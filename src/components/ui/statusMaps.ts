import type { PaymentStatus, QuotationStatus } from '../../api/quotationsApi';
import type { ReceiptStatus } from '../../api/receiptsApi';

export interface StatusMeta { label: string; color: string }

export const QUOTATION_STATUS: Record<QuotationStatus, StatusMeta> = {
  draft: { label: 'Borrador', color: 'medium' },
  sent: { label: 'Enviada', color: 'warning' },
  accepted: { label: 'Aceptada', color: 'success' },
  reserved: { label: 'Reservada', color: 'primary' },
  completed: { label: 'Completada', color: 'success' },
  rejected: { label: 'Rechazada', color: 'danger' },
  cancelled: { label: 'Cancelada', color: 'medium' },
};

export const RECEIPT_STATUS: Record<ReceiptStatus, StatusMeta> = {
  draft: { label: 'Por confirmar', color: 'warning' },
  confirmed: { label: 'Confirmado', color: 'primary' },
  issued: { label: 'Emitido', color: 'success' },
  cancelled: { label: 'Cancelado', color: 'danger' },
};

export const PAYMENT_STATUS: Record<PaymentStatus, StatusMeta> = {
  pending: { label: 'Pago pendiente', color: 'medium' },
  partial: { label: 'Pago parcial', color: 'warning' },
  paid: { label: 'Pagada', color: 'success' },
};
