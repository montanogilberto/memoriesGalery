/** Pagos ficticios de `npm run dev:demo`: imitan las reglas del backend, en memoria. */
import type { SaveTarget } from '../api/customersApi';
import { PossibleDuplicateError, RefusedError, StaleError } from '../api/errors';
import type { PaymentMethod, Receipt, ReceiptFilter, ReceiptInput, ReceiptStatus, ReceiptSummary } from '../api/receiptsApi';
import { addDaysISO, fmtMXN, todayISO } from '../utils/format';
import { receiptAmounts, receiptBalance, type ReceiptBalance } from '../utils/receiptMath';
import { canReceivePayments, countsAsPaid } from '../utils/receiptStatus';
import { quotationRows } from './demoQuotations';

/** `balance` solo se guarda al emitir; antes se calcula al consultar. */
type Stored = Receipt;

const delay = () => new Promise(r => setTimeout(r, 600));
const folio = (n: number) => `REC-DEMO-${String(n).padStart(4, '0')}`;

/** Hace N días, cliente, su cotización y total acordado, forma de pago, estado, conceptos. En orden de registro. */
const SEEDS: [number, number, string, [number, number] | null, PaymentMethod, ReceiptStatus, [string, number][]][] = [
  [20, 7, 'Siete', [2, 5400], 'transfer', 'issued', [['Decoración completa', 5400]]],
  [14, 6, 'Seis', [3, 18500], 'transfer', 'issued', [['Anticipo de decoración', 9250]]],
  [6, 1, 'Uno', null, 'cash', 'issued', [['Caminito floral', 1500]]],
  [3, 3, 'Tres', [6, 12800], 'card', 'issued', [['Anticipo de decoración', 6400]]],
  [2, 2, 'Dos', [7, 8450], 'cash', 'issued', [['Anticipo de decoración floral', 3200], ['Tripié de bienvenida', 800]]],
  [1, 4, 'Cuatro', null, 'cash', 'confirmed', [['Arreglo floral', 800]]],
  [0, 5, 'Cinco', [4, 6900], 'transfer', 'draft', [['Anticipo de decoración', 1000]]],
];

let store: Stored[] = SEEDS.map(([ago, eventCustomerId, name, quotation, paymentMethod, status, items], i) => {
  const date = addDaysISO(todayISO(), -ago);
  const input = { items: items.map(([description, amount]) => ({ description, amount })), discountAmount: 0, additionalCharges: 0 };
  const amounts = receiptAmounts(input);
  const issued = status === 'issued';
  return {
    ...input, ...amounts, paymentReceiptId: i + 1, receiptNumber: issued ? folio(i + 1) : null, receiptDate: issued ? date : null,
    eventCustomerId, customerName: `Cliente Ejemplo ${name}`, customerPhone: `000-000-000${eventCustomerId}`, customerAddress: '',
    quotationId: quotation?.[0] ?? null, quotationNumber: quotation && `COT-DEMO-000${quotation[0]}`, eventDate: null, eventType: '',
    paymentDate: date, paymentMethod, paymentReference: '', notes: '', additionalChargesLabel: '', status, statusReason: '', updatedAt: null,
    balance: issued && quotation ? receiptBalance(quotation[1], 0, amounts.total) : null,
  };
});
const requests = new Map<string, number>();
let lastId = store.length;
let lastFolio = store.filter(r => r.receiptNumber).length;

/** Todos los pagos, para las cuentas de cotizaciones y clientes. */
export const receiptRows = (): readonly Receipt[] => store;

const find = (id: number): Stored => {
  const r = store.find(x => x.paymentReceiptId === id);
  if (!r) throw new RefusedError('No encontramos este pago.');
  return r;
};
const update = (id: number, change: Partial<Stored>): Receipt => {
  store = store.map(r => (r.paymentReceiptId === id ? { ...r, ...change, updatedAt: new Date().toISOString() } : r));
  return full(find(id));
};

const current = (quotationNumber: string) => quotationRows().find(q => q.quotationNumber === quotationNumber)!;
const previousPaid = (r: Stored): number => receiptAmounts({
  items: store
    .filter(o => o.paymentReceiptId !== r.paymentReceiptId && o.quotationNumber === r.quotationNumber && countsAsPaid(o.status))
    .map(o => ({ amount: o.total })),
  discountAmount: 0, additionalCharges: 0,
}).total;
const liveBalance = (r: Stored): ReceiptBalance | null => (
  r.quotationNumber ? receiptBalance(current(r.quotationNumber).agreedTotal, previousPaid(r), r.status === 'cancelled' ? 0 : r.total) : null
);
const full = (r: Stored): Receipt => ({ ...r, balance: r.receiptNumber ? r.balance : liveBalance(r) });

function payableQuotation(quotationId: number) {
  const q = quotationRows().find(x => x.quotationId === quotationId);
  if (!q || !canReceivePayments(q.status)) {
    throw new RefusedError('Esta cotización no admite pagos o tiene una versión más reciente. Edita el pago y revisa la cotización.');
  }
  return q;
}
const changed = () => new RefusedError('El estado de este pago cambió. Actualiza la página.');

export async function list(f: ReceiptFilter): Promise<{ rows: ReceiptSummary[]; totalCount: number }> {
  await delay();
  const search = (f.search ?? '').trim().toLowerCase();
  const rows = store.filter(r =>
    (!f.status || r.status === f.status) && (!f.eventCustomerId || r.eventCustomerId === f.eventCustomerId)
    && (!f.dateFrom || r.paymentDate >= f.dateFrom) && (!f.dateTo || r.paymentDate <= f.dateTo)
    && [r.receiptNumber, r.quotationNumber, r.customerName].some(v => v?.toLowerCase().includes(search))).reverse();
  return { rows, totalCount: rows.length };
}

export async function get(id: number): Promise<Receipt | null> {
  await delay();
  const r = store.find(x => x.paymentReceiptId === id);
  return r ? full(r) : null;
}

export async function saveDraft(input: ReceiptInput, { id, requestId, expectedUpdatedAt }: SaveTarget): Promise<Receipt> {
  await delay();
  const existing = requests.get(requestId);
  if (id === undefined && existing) return full(find(existing));
  const quotation = input.quotationId === null ? null : payableQuotation(input.quotationId);
  const amounts = receiptAmounts(input);
  if (input.items.length === 0 || input.items.some(i => !(i.amount > 0)) || amounts.total <= 0) throw new RefusedError('El pago debe ser mayor que cero.');
  const data = {
    ...input, ...amounts, quotationNumber: quotation?.quotationNumber ?? null,
    eventCustomerId: quotation?.eventCustomerId ?? input.eventCustomerId, eventDate: input.eventDate ?? quotation?.eventDate ?? null,
  };
  if (id !== undefined) {
    const r = find(id);
    if (r.status !== 'draft') throw new RefusedError('Este pago ya se confirmó y no se puede editar.');
    if (r.updatedAt !== expectedUpdatedAt) throw new StaleError();
    return update(id, data);
  }
  const receipt: Stored = {
    ...data, paymentReceiptId: ++lastId, receiptNumber: null, receiptDate: null, status: 'draft', statusReason: '', updatedAt: null, balance: null,
  };
  store = [...store, receipt];
  requests.set(requestId, receipt.paymentReceiptId);
  return full(receipt);
}

export async function confirm(id: number, expectedUpdatedAt: string | null, allowDuplicate: boolean): Promise<Receipt> {
  await delay();
  const r = find(id);
  if (r.status !== 'draft') throw changed();
  if (r.updatedAt !== expectedUpdatedAt) throw new StaleError();
  if (r.quotationId !== null) {
    payableQuotation(r.quotationId);
    const { remainingBalance } = liveBalance(r)!;
    if (remainingBalance < 0) {
      const due = receiptBalance(remainingBalance, 0, -r.total).remainingBalance;
      throw new RefusedError(`Este pago supera lo que falta por pagar de la cotización (${fmtMXN(due)}).`);
    }
  }
  const sameAccount = (o: Stored) => (r.quotationNumber
    ? o.quotationNumber === r.quotationNumber
    : r.eventCustomerId !== null ? o.eventCustomerId === r.eventCustomerId : o.customerName.toLowerCase() === r.customerName.toLowerCase());
  const repeated = store.some(o => o.paymentReceiptId !== id && countsAsPaid(o.status) && sameAccount(o)
    && o.total === r.total && o.paymentDate === r.paymentDate && o.paymentMethod === r.paymentMethod);
  if (repeated && !allowDuplicate) throw new PossibleDuplicateError();
  return update(id, { status: 'confirmed' });
}

export async function issue(id: number): Promise<Receipt> {
  await delay();
  const r = find(id);
  if (r.status === 'issued') return full(r);
  if (r.status === 'draft') throw new RefusedError('Confirma primero que el dinero se recibió.');
  if (r.status !== 'confirmed') throw changed();
  return update(id, { status: 'issued', receiptNumber: folio(++lastFolio), receiptDate: todayISO(), balance: liveBalance(r) });
}

export async function cancel(id: number, reason: string): Promise<Receipt> {
  await delay();
  if (!countsAsPaid(find(id).status)) throw changed();
  if (!reason) throw new RefusedError('Escribe el motivo de la cancelación.');
  return update(id, { status: 'cancelled', statusReason: reason });
}

export async function discard(id: number): Promise<void> {
  await delay();
  if (find(id).status !== 'draft') throw changed();
  store = store.filter(r => r.paymentReceiptId !== id);
}
