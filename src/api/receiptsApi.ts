import { IS_DEMO } from '../utils/appEnv';
import type { ReceiptBalance } from '../utils/receiptMath';
import type { SaveTarget } from './customersApi';
import { ModuleUnavailableError } from './errors';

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

/**
 * Pagos recibidos y sus recibos.
 * PENDIENTE: conectar a POST /paymentReceipts (rama feat/quotations de smartloans_backend) cuando
 * esté instalado; ver docs/contratos-backend.md. Hasta entonces solo funciona en modo demostración.
 */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoReceipts');
  throw new ModuleUnavailableError();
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
