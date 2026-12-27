import { IS_DEMO, MODULES_CONNECTED } from '../utils/appEnv';
import type { ReceiptBalance } from '../utils/receiptMath';
import type { SaveTarget } from './customersApi';
import { ModuleUnavailableError } from './errors';
import { PAGE_SIZE, callModule, findInModule, targetFields, withTexts } from './moduleClient';


/** draft = registrado, no cuenta; confirmed = una persona dice que el dinero se recibió; issued = ya tiene recibo. */
export type ReceiptStatus = 'draft' | 'confirmed' | 'issued' | 'cancelled';
export type PaymentMethod = 'cash' | 'transfer' | 'card' | 'other';

export interface ReceiptItem {
  description: string;
  amount: number;
}

/** Lo que captura el personal. Folio, fecha del recibo, importes y estado los pone el backend. */
export interface ReceiptInput {
  /** Enlaces; los datos impresos son la copia guardada en el pago. */
  eventCustomerId: number | null;
  /** La versión en vigor al registrar el pago. */
  quotationId: number | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  eventDate: string | null;
  eventType: string;
  /** Día en que se recibió el dinero 'YYYY-MM-DD'. */
  paymentDate: string;
  paymentMethod: PaymentMethod;
  /** Clave de rastreo, autorización o similar. Interna: no se imprime. */
  paymentReference: string;
  /** Internas: no se imprimen. */
  notes: string;
  items: ReceiptItem[];
  discountAmount: number;
  additionalCharges: number;
  additionalChargesLabel: string;
}

export interface Receipt extends ReceiptInput {
  paymentReceiptId: number;
  /** Los asigna el backend al emitir; null antes. */
  receiptNumber: string | null;
  receiptDate: string | null;
  quotationNumber: string | null;
  subtotal: number;
  /** Lo recibido en este pago. */
  total: number;
  status: ReceiptStatus;
  statusReason: string;
  updatedAt: string | null;
  /** null sin cotización. Congelado al emitir; antes se calcula al consultar. */
  balance: ReceiptBalance | null;
}

export type ReceiptSummary = Pick<
  Receipt, 'paymentReceiptId' | 'receiptNumber' | 'customerName' | 'paymentDate' | 'paymentMethod' | 'total' | 'quotationNumber' | 'status'
>;

export interface ReceiptFilter {
  search?: string;
  status?: ReceiptStatus;
  eventCustomerId?: number;
  dateFrom?: string;
  dateTo?: string;
}

type Row = Omit<Receipt, 'updatedAt'> & { updated_at: string | null };
type Answer = { paymentReceipt: Row };

const toReceipt = ({ paymentReceipt: r }: Answer): Receipt => ({
  ...withTexts(r, ['customerPhone', 'customerAddress', 'eventType', 'paymentReference', 'notes', 'additionalChargesLabel', 'statusReason']),
  updatedAt: r.updated_at,
});

const remote = {
  async list({ dateFrom, dateTo, ...filter }: ReceiptFilter) {
    const { paymentReceipts, totalCount } = await callModule<{ paymentReceipts: ReceiptSummary[]; totalCount: number }>(
      'paymentReceipts', 'list', { ...filter, paymentDateFrom: dateFrom, paymentDateTo: dateTo, pageSize: PAGE_SIZE },
    );
    return { rows: paymentReceipts, totalCount };
  },
  async get(id: number) {
    const found = await findInModule<Answer>('paymentReceipts', { paymentReceiptId: id });
    return found && toReceipt(found);
  },
  async saveDraft(input: ReceiptInput, target: SaveTarget) {
    return toReceipt(await callModule<Answer>('paymentReceipts', 'save_draft', { ...input, ...targetFields('paymentReceiptId', target) }));
  },
  async confirm(id: number, expectedUpdatedAt: string | null, allowDuplicate: boolean) {
    return toReceipt(await callModule<Answer>('paymentReceipts', 'confirm', { paymentReceiptId: id, expectedUpdatedAt, allowDuplicate }));
  },
  async issue(id: number) {
    return toReceipt(await callModule<Answer>('paymentReceipts', 'issue', { paymentReceiptId: id }));
  },
  async cancel(id: number, reason: string) {
    return toReceipt(await callModule<Answer>('paymentReceipts', 'cancel', { paymentReceiptId: id, statusReason: reason }));
  },
  async discard(id: number) {
    await callModule('paymentReceipts', 'discard_draft', { paymentReceiptId: id });
  },
};

/** Pagos recibidos y sus recibos. En demostración los datos viven en memoria; el contrato está en docs/contratos-backend.md. */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoReceipts');
  if (!MODULES_CONNECTED) throw new ModuleUnavailableError();
  return remote;
}

export async function listReceipts(filter: ReceiptFilter = {}): Promise<{ rows: ReceiptSummary[]; totalCount: number }> {
  return (await backend()).list(filter);
}

export async function getReceipt(id: number): Promise<Receipt | null> {
  return (await backend()).get(id);
}

/** Registra el pago sin contarlo. `requestId` se repite en los reintentos para no crear dos. */
export async function saveReceiptDraft(input: ReceiptInput, target: SaveTarget): Promise<Receipt> {
  return (await backend()).saveDraft(input, target);
}

/**
 * Una persona declara que el dinero se recibió. `expectedUpdatedAt` siempre se envía: nadie confirma
 * un pago que cambió después de leerlo. Lanza PossibleDuplicateError si ya hay uno igual.
 */
export async function confirmReceipt(id: number, expectedUpdatedAt: string | null, allowDuplicate: boolean): Promise<Receipt> {
  return (await backend()).confirm(id, expectedUpdatedAt, allowDuplicate);
}

/** Asigna el folio y congela el recibo. Un pago sin confirmar se rechaza. */
export async function issueReceipt(id: number): Promise<Receipt> {
  return (await backend()).issue(id);
}

/** Deja de contar, pero conserva sus datos y su folio. */
export async function cancelReceipt(id: number, reason: string): Promise<Receipt> {
  return (await backend()).cancel(id, reason);
}

/** Borra un pago sin confirmar: nunca tuvo folio ni contó. */
export async function discardReceipt(id: number): Promise<void> {
  return (await backend()).discard(id);
}
