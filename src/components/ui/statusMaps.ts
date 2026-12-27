import type { QuotationStatus } from '../../api/quotationsApi';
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
  issued: { label: 'Emitido', color: 'success' },
  cancelled: { label: 'Cancelado', color: 'danger' },
};
