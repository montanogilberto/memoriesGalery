import type { QuotationStatus } from '../api/quotationsApi';
import type { ReceiptStatus } from '../api/receiptsApi';

export type ReceiptAction = 'confirm' | 'issue' | 'cancel' | 'discard';

/** Una cotización recibe pagos desde que el cliente la acepta. */
export const canReceivePayments = (status: QuotationStatus): boolean => ['accepted', 'reserved', 'completed'].includes(status);

/** Solo lo que una persona confirmó como recibido cuenta para el saldo. */
export const countsAsPaid = (status: ReceiptStatus): boolean => status === 'confirmed' || status === 'issued';

/** Acciones que se ofrecen, en orden de uso. Cancelar es solo de administrador o gerente. */
export function receiptActions(status: ReceiptStatus, canManage: boolean): ReceiptAction[] {
  if (status === 'draft') return ['confirm', 'discard'];
  if (status === 'cancelled') return [];
  return [...(status === 'confirmed' ? ['issue' as const] : []), ...(canManage ? ['cancel' as const] : [])];
}
