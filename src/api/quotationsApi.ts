import { IS_DEMO } from '../utils/appEnv';
import type { QuotationAmounts } from '../utils/quotationMath';
import type { PaymentMethod, ReceiptStatus } from './receiptsApi';
import type { SaveTarget } from './customersApi';
import { ModuleUnavailableError } from './errors';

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
  eventCustomerId: number | null;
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

/**
 * Cotizaciones de la empresa.
 * PENDIENTE: conectar a POST /quotations (rama feat/quotations de smartloans_backend) cuando esté
 * instalado; siempre con taxMode 'none'. Hasta entonces solo funciona en modo demostración.
 */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoQuotations');
  throw new ModuleUnavailableError();
}

export async function listQuotations(filter: QuotationFilter = {}): Promise<{ rows: QuotationSummary[]; totalCount: number }> {
  return (await backend()).list(filter);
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
