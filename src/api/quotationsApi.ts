import { IS_DEMO, MODULES_CONNECTED } from '../utils/appEnv';
import type { QuotationAmounts } from '../utils/quotationMath';
import type { PaymentMethod, ReceiptStatus } from './receiptsApi';
import type { SaveTarget } from './customersApi';
import { ModuleUnavailableError } from './errors';
import { PAGE_SIZE, callModule, findInModule, targetFields, withTexts } from './moduleClient';


export type QuotationStatus =
  | 'draft' | 'sent' | 'accepted' | 'rejected' | 'reserved' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'partial' | 'paid';

export interface QuotationItem {
  concept: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

/** Lo que captura el personal. Folio, fecha, importes y estado los pone el backend. */
export interface QuotationInput {
  /** Enlace al historial del cliente; los datos impresos son la copia de esta cotización. */
  eventCustomerId: number | null;
  customerName: string;
  customerPhone: string;
  customerWhatsapp: string;
  customerEmail: string;
  customerAddress: string;
  /** Días de calendario 'YYYY-MM-DD'. */
  eventDate: string | null;
  eventType: string;
  eventLocation: string;
  /** Internas: nunca se imprimen. */
  notes: string;
  validUntil: string | null;
  items: QuotationItem[];
  discountType: 'amount' | 'percent' | null;
  discountValue: number | null;
  additionalCharges: number;
  additionalChargesLabel: string;
  depositPercent: number;
  showItemPrices: boolean;
  /** Un término por renglón. {anticipo} se imprime como el porcentaje; ya enviada, llega sustituido. */
  termsText: string;
}

/** Cuenta del folio, calculada al consultar a partir de los pagos confirmados. */
export interface QuotationAccount {
  agreedTotal: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
}

export interface Quotation extends QuotationInput, QuotationAmounts, QuotationAccount {
  quotationId: number;
  quotationNumber: string;
  versionNumber: number;
  /** La versión en vigor: solo una por folio. */
  isCurrent: boolean;
  status: QuotationStatus;
  quotationDate: string;
  statusReason: string;
  updatedAt: string | null;
  versions: { quotationId: number; versionNumber: number; status: QuotationStatus }[];
  /** Todos los pagos del folio; solo los confirmados o emitidos cuentan en la cuenta. */
  payments: {
    paymentReceiptId: number; receiptNumber: string | null; paymentDate: string; paymentMethod: PaymentMethod; total: number; status: ReceiptStatus;
  }[];
}

export interface QuotationSummary extends QuotationAccount {
  quotationId: number;
  quotationNumber: string;
  versionNumber: number;
  customerName: string;
  /** Solo en demostración: el backend no lo incluye en la lista. */
  eventCustomerId?: number | null;
  createdDate: string;
  eventDate: string | null;
  total: number;
  deposit: number;
  remainingBalance: number;
  status: QuotationStatus;
}

export interface QuotationFilter {
  search?: string;
  status?: QuotationStatus;
  eventCustomerId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export type StatusAction = 'send' | 'accept' | 'reject' | 'reserve' | 'complete' | 'cancel' | 'discard_draft';

/** Avisos al reservar; nunca bloquean. */
export interface ActionResult { sameDayReserved?: number; depositCovered?: boolean }

type Row = Omit<Quotation, 'updatedAt'> & { updated_at: string | null };
type SummaryRow = Omit<QuotationSummary, 'createdDate' | 'deposit'> & { quotationDate: string; depositAmount: number };

const toQuotation = (r: Row): Quotation => ({
  ...withTexts(r, [
    'customerPhone', 'customerWhatsapp', 'customerEmail', 'customerAddress', 'eventType', 'eventLocation', 'notes', 'additionalChargesLabel',
    'termsText', 'statusReason',
  ]),
  items: r.items.map(i => withTexts(i, ['description'])), updatedAt: r.updated_at,
});
/** Este módulo solo acepta dígitos y un + inicial; los clientes guardan el teléfono con formato. */
const dialable = (phone: string) => phone.replace(/[\s().-]/g, '');

const remote = {
  async list({ dateFrom, dateTo, ...filter }: QuotationFilter, page = 1) {
    const { quotations, totalCount } = await callModule<{ quotations: SummaryRow[]; totalCount: number }>(
      'quotations', 'list', { ...filter, quotationDateFrom: dateFrom, quotationDateTo: dateTo, page, pageSize: PAGE_SIZE },
    );
    return { rows: quotations.map((q): QuotationSummary => ({ ...q, createdDate: q.quotationDate, deposit: q.depositAmount })), totalCount };
  },
  async get(id: number) {
    const found = await findInModule<{ quotation: Row }>('quotations', { quotationId: id });
    return found && toQuotation(found.quotation);
  },
  async saveDraft(input: QuotationInput, target: SaveTarget) {
    const saved = await callModule<{ quotation: Row }>('quotations', 'save_draft', {
      ...input, customerPhone: dialable(input.customerPhone), customerWhatsapp: dialable(input.customerWhatsapp), taxMode: 'none',
      ...targetFields('quotationId', target),
    });
    return toQuotation(saved.quotation);
  },
  changeStatus: (id: number, action: StatusAction, reason: string): Promise<ActionResult> =>
    callModule<ActionResult>('quotations', action, { quotationId: id, statusReason: reason }),
  async createVersion(id: number, requestId: string) {
    return toQuotation((await callModule<{ quotation: Row }>('quotations', 'create_version', { quotationId: id, clientRequestId: requestId })).quotation);
  },
  async duplicate(id: number, requestId: string) {
    return toQuotation((await callModule<{ quotation: Row }>('quotations', 'duplicate', { quotationId: id, clientRequestId: requestId })).quotation);
  },
};

/** Cotizaciones de la empresa. En demostración los datos viven en memoria; el contrato está en docs/contratos-backend.md. */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoQuotations');
  if (!MODULES_CONNECTED) throw new ModuleUnavailableError();
  return remote;
}

export async function listQuotations(filter: QuotationFilter = {}): Promise<{ rows: QuotationSummary[]; totalCount: number }> {
  return (await backend()).list(filter);
}

/** Todas las páginas, para sumar sin dejar ninguna fuera (inicio). */
export async function listAllQuotations(): Promise<QuotationSummary[]> {
  const source = await backend();
  const { rows, totalCount } = await source.list({}, 1);
  const all = [...rows];
  for (let page = 2; all.length < totalCount; page += 1) {
    const next = await source.list({}, page);
    if (next.rows.length === 0) break;
    all.push(...next.rows);
  }
  return all;
}

export async function getQuotation(id: number): Promise<Quotation | null> {
  return (await backend()).get(id);
}

export async function saveQuotationDraft(input: QuotationInput, target: SaveTarget): Promise<Quotation> {
  return (await backend()).saveDraft(input, target);
}

/** `reason` es obligatorio al cancelar una reservada. */
export async function changeQuotationStatus(id: number, action: StatusAction, reason: string): Promise<ActionResult> {
  return (await backend()).changeStatus(id, action, reason);
}

/** Una enviada no se edita: el cambio es una versión nueva del mismo folio. Si ya hay un borrador, lo devuelve. */
export async function createQuotationVersion(id: number, requestId: string): Promise<Quotation> {
  return (await backend()).createVersion(id, requestId);
}

export async function duplicateQuotation(id: number, requestId: string): Promise<Quotation> {
  return (await backend()).duplicate(id, requestId);
}
