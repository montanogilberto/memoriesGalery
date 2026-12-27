import { IS_DEMO } from '../utils/appEnv';
import { ModuleUnavailableError } from './errors';

export type ReceiptStatus = 'issued' | 'cancelled';

export interface ReceiptItem {
  description: string;
  amount: number;
}

/** Lo que captura el personal. El folio y el total los pone el backend. */
export interface ReceiptInput {
  receiptDate: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: ReceiptItem[];
}

export interface Receipt extends ReceiptInput {
  paymentReceiptId: number;
  receiptNumber: number;
  total: number;
  status: ReceiptStatus;
  /** Enlaces opcionales; los datos impresos son la copia guardada en el recibo. */
  eventCustomerId?: number | null;
  quotationNumber?: string | null;
}

export type ReceiptSummary = Pick<
  Receipt, 'paymentReceiptId' | 'receiptNumber' | 'receiptDate' | 'customerName' | 'total' | 'status'
>;

/**
 * Recibos de pago.
 * PENDIENTE: conectar a POST /paymentReceipts cuando posgmo-factory genere el módulo
 * (prd_paymentReceipt.json). Hasta entonces solo funciona en modo demostración.
 */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoReceipts');
  throw new ModuleUnavailableError();
}

export async function listReceipts(filter: { eventCustomerId?: number } = {}): Promise<ReceiptSummary[]> {
  return (await backend()).list(filter);
}

export async function getReceipt(id: number): Promise<Receipt | null> {
  return (await backend()).get(id);
}

/** `requestId` se repite en los reintentos: el mismo envío nunca crea dos recibos. */
export async function createReceipt(input: ReceiptInput, requestId: string): Promise<Receipt> {
  return (await backend()).create(input, requestId);
}

/** Un recibo emitido no se edita: se cancela (conserva su número) y se emite otro. */
export async function cancelReceipt(id: number): Promise<Receipt> {
  return (await backend()).cancel(id);
}
