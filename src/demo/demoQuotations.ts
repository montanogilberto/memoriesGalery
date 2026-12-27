/** Cotizaciones ficticias de `npm run dev:demo`: imitan las reglas del backend, en memoria. */
import type { SaveTarget } from '../api/customersApi';
import { RefusedError, StaleError } from '../api/errors';
import type {
  ActionResult, Quotation, QuotationAccount, QuotationFilter, QuotationInput, QuotationStatus, QuotationSummary, StatusAction,
} from '../api/quotationsApi';
import { addDaysISO, todayISO } from '../utils/format';
import { fmtPercent, quotationAmounts } from '../utils/quotationMath';
import { TRANSITIONS } from '../utils/quotationStatus';
import { countsAsPaid } from '../utils/receiptStatus';
import { receiptRows } from './demoReceipts';

type Stored = QuotationInput & Pick<
  Quotation, 'quotationId' | 'quotationNumber' | 'versionNumber' | 'isCurrent' | 'status' | 'quotationDate' | 'statusReason' | 'updatedAt'
>;

const delay = () => new Promise(r => setTimeout(r, 600));
const cents = (n: number) => Math.round(n * 100) / 100;
const folio = (n: number) => `COT-DEMO-${String(n).padStart(4, '0')}`;

/** Cliente, creada hace N días, evento en N días, tipo, estado, importe de su decoración. De la más antigua a la más nueva. */
const SEEDS: [number, string, number, number | null, string, QuotationStatus, number][] = [
  [8, 'Ocho', 41, -10, 'Bautizo', 'rejected', 1800],
  [7, 'Siete', 30, -4, 'Aniversario', 'completed', 3100],
  [6, 'Seis', 16, 2, 'Boda', 'reserved', 16200],
  [5, 'Cinco', 8, 15, 'XV años', 'accepted', 4600],
  [4, 'Cuatro', 5, null, '', 'sent', 900],
  [3, 'Tres', 4, 9, 'Boda', 'reserved', 10500],
  [2, 'Dos', 3, 21, 'Graduación', 'accepted', 6150],
  [1, 'Uno', 0, 34, 'Baby shower', 'draft', 0],
];

let store: Stored[] = SEEDS.map(([customer, name, ago, inDays, eventType, status, decoration], i) => ({
  quotationId: i + 1, quotationNumber: folio(i + 1), versionNumber: 1, isCurrent: true, status,
  quotationDate: addDaysISO(todayISO(), -ago), statusReason: '', updatedAt: null,
  eventCustomerId: customer, customerName: `Cliente Ejemplo ${name}`, customerPhone: `000-000-000${customer}`,
  customerWhatsapp: '', customerEmail: '', customerAddress: '',
  eventDate: inDays === null ? null : addDaysISO(todayISO(), inDays), eventType, eventLocation: '', notes: '', validUntil: null,
  items: [
    { concept: 'Caminito floral', description: 'Caminito de arreglos florales para mesa de 24 personas con flor natural.', quantity: 1, unitPrice: 1500 },
    { concept: 'Tripié de bienvenida', description: 'Tripié con arreglo floral al pie y datos personalizados en vinil.', quantity: 1, unitPrice: 800 },
    ...(decoration ? [{ concept: 'Decoración floral', description: 'Decoración del salón y montaje.', quantity: 1, unitPrice: decoration }] : []),
  ],
  discountType: null, discountValue: null, additionalCharges: 0, additionalChargesLabel: '', depositPercent: 50, showItemPrices: true,
  termsText: 'Los precios incluyen la preparación, montaje y arreglos descritos.\nPara reservar la fecha se requiere un anticipo del {anticipo}.',
}));
const requests = new Map<string, number>();
let lastFolio = store.length;
let lastId = store.length;

const find = (id: number): Stored => {
  const q = store.find(x => x.quotationId === id);
  if (!q) throw new RefusedError('No encontramos esta cotización.');
  return q;
};
const update = (id: number, change: Partial<Stored>) => {
  store = store.map(q => (q.quotationId === id ? { ...q, ...change, updatedAt: new Date().toISOString() } : q));
};
const totals = (q: Stored) => quotationAmounts(q);

function account(quotationNumber: string): QuotationAccount {
  const current = store.find(q => q.quotationNumber === quotationNumber && q.isCurrent)!;
  const agreedTotal = totals(current).total;
  const paidAmount = cents(receiptRows().filter(r => r.quotationNumber === quotationNumber && countsAsPaid(r.status)).reduce((a, r) => a + r.total, 0));
  return {
    agreedTotal, paidAmount, balanceDue: cents(agreedTotal - paidAmount),
    paymentStatus: paidAmount === 0 ? 'pending' : paidAmount >= agreedTotal ? 'paid' : 'partial',
  };
}

const full = (q: Stored): Quotation => ({
  ...q, ...totals(q), ...account(q.quotationNumber),
  termsText: q.status === 'draft' ? q.termsText : q.termsText.replaceAll('{anticipo}', fmtPercent(q.depositPercent)),
  versions: store.filter(v => v.quotationNumber === q.quotationNumber)
    .map(v => ({ quotationId: v.quotationId, versionNumber: v.versionNumber, status: v.status })),
  payments: receiptRows().filter(r => r.quotationNumber === q.quotationNumber).map(r => ({
    paymentReceiptId: r.paymentReceiptId, receiptNumber: r.receiptNumber, paymentDate: r.paymentDate, paymentMethod: r.paymentMethod,
    total: r.total, status: r.status,
  })),
});

/** Versiones en vigor, de la más nueva a la más antigua. */
export const quotationRows = (): QuotationSummary[] => store.filter(q => q.isCurrent).map(q => {
  const t = totals(q);
  return {
    quotationId: q.quotationId, quotationNumber: q.quotationNumber, versionNumber: q.versionNumber, customerName: q.customerName,
    eventCustomerId: q.eventCustomerId, createdDate: q.quotationDate, eventDate: q.eventDate, total: t.total,
    deposit: t.depositAmount, remainingBalance: t.remainingBalance, status: q.status, ...account(q.quotationNumber),
  };
}).sort((a, b) => b.quotationNumber.localeCompare(a.quotationNumber));

export async function list(f: QuotationFilter, _page = 1): Promise<{ rows: QuotationSummary[]; totalCount: number }> {
  await delay();
  const search = (f.search ?? '').trim().toLowerCase();
  const rows = quotationRows().filter(q =>
    (!f.status || q.status === f.status) && (!f.eventCustomerId || q.eventCustomerId === f.eventCustomerId)
    && (!f.dateFrom || q.createdDate >= f.dateFrom) && (!f.dateTo || q.createdDate <= f.dateTo)
    && [q.quotationNumber, q.customerName].some(v => v.toLowerCase().includes(search)));
  return { rows, totalCount: rows.length };
}

export async function get(id: number): Promise<Quotation | null> {
  await delay();
  const q = store.find(x => x.quotationId === id);
  return q ? full(q) : null;
}

function insert(row: Omit<Stored, 'quotationId'>, requestId: string): Quotation {
  const q = { ...row, quotationId: ++lastId };
  store = [...store, q];
  requests.set(requestId, q.quotationId);
  return full(q);
}
const fresh = { versionNumber: 1, isCurrent: true, status: 'draft' as const, statusReason: '', updatedAt: null };

export async function saveDraft(input: QuotationInput, { id, requestId, expectedUpdatedAt }: SaveTarget): Promise<Quotation> {
  await delay();
  if (id !== undefined) {
    const q = find(id);
    if (q.status !== 'draft') throw new RefusedError('Esta cotización ya se envió y no se puede editar.');
    if (q.updatedAt !== expectedUpdatedAt) throw new StaleError();
    update(id, input);
    return full(find(id));
  }
  const existing = requests.get(requestId);
  if (existing) return full(find(existing));
  return insert({ ...input, ...fresh, quotationNumber: folio(++lastFolio), quotationDate: todayISO() }, requestId);
}

function send(q: Stored): void {
  if (q.status !== 'draft') throw new RefusedError('Esta cotización ya se envió.');
  if (q.items.length === 0 || totals(q).total <= 0) throw new RefusedError('Agrega al menos un concepto con precio antes de enviarla.');
  if (q.validUntil && q.validUntil < todayISO()) throw new RefusedError('La vigencia ya pasó. Cambia la fecha antes de enviarla.');
  const previous = store.find(v => v.quotationNumber === q.quotationNumber && v.isCurrent && v.quotationId !== q.quotationId);
  if (previous) {
    if (!['sent', 'accepted', 'rejected'].includes(previous.status)) throw new RefusedError('La versión anterior ya no admite cambios.');
    if (totals(q).total < account(q.quotationNumber).paidAmount) throw new RefusedError('El total no puede ser menor que lo que el cliente ya pagó.');
    update(previous.quotationId, { isCurrent: false });
  }
  update(q.quotationId, { status: 'sent', isCurrent: true, quotationDate: todayISO() });
}

export async function changeStatus(id: number, action: StatusAction, reason: string): Promise<ActionResult> {
  await delay();
  const q = find(id);
  if (action === 'send') {
    send(q);
    return {};
  }
  if (action === 'discard_draft') {
    if (q.status !== 'draft') throw new RefusedError('Solo se descarta un borrador.');
    if (q.versionNumber > 1) store = store.filter(x => x.quotationId !== id);
    else update(id, { status: 'cancelled', statusReason: reason });
    return {};
  }
  const { from, to } = TRANSITIONS[action];
  if (!q.isCurrent || !from.includes(q.status)) throw new RefusedError('El estado de la cotización cambió. Actualiza la página.');
  if (action === 'cancel' && q.status === 'reserved' && !reason) throw new RefusedError('Escribe el motivo de la cancelación.');
  if (action !== 'reserve') {
    update(id, { status: to, statusReason: reason });
    return {};
  }
  const { paidAmount } = account(q.quotationNumber);
  if (!q.eventDate) throw new RefusedError('Para reservar falta la fecha del evento.');
  if (paidAmount <= 0) throw new RefusedError('Para reservar falta un pago confirmado.');
  update(id, { status: to });
  return {
    depositCovered: paidAmount >= totals(q).depositAmount,
    sameDayReserved: store.filter(o => o.quotationId !== id && o.isCurrent && o.status === 'reserved' && o.eventDate === q.eventDate).length,
  };
}

export async function createVersion(id: number, requestId: string): Promise<Quotation> {
  await delay();
  const q = find(id);
  const draft = store.find(v => v.quotationNumber === q.quotationNumber && v.status === 'draft');
  if (draft) return full(draft);
  if (!q.isCurrent || !['sent', 'accepted', 'rejected'].includes(q.status)) throw new RefusedError('Esta cotización ya no admite una versión nueva.');
  const versionNumber = Math.max(...store.filter(v => v.quotationNumber === q.quotationNumber).map(v => v.versionNumber)) + 1;
  return insert({ ...q, ...fresh, versionNumber, isCurrent: false, quotationDate: todayISO() }, requestId);
}

export async function duplicate(id: number, requestId: string): Promise<Quotation> {
  await delay();
  const existing = requests.get(requestId);
  if (existing) return full(find(existing));
  return insert({
    ...find(id), ...fresh, quotationNumber: folio(++lastFolio), quotationDate: todayISO(), eventDate: null, validUntil: null,
  }, requestId);
}
