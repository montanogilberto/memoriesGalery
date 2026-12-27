import type { ActionCopy } from '../../../components/ui/StatusChange';
import type { ReceiptAction } from '../../../utils/receiptStatus';

export const ACTION_COPY: Record<ReceiptAction, ActionCopy> = {
  confirm: {
    label: 'Confirmar pago recibido', done: 'Pago confirmado. Ya puedes emitir su recibo.',
    explain: 'Hazlo solo si ya verificaste que el dinero llegó. Desde aquí cuenta para el saldo y ya no se edita.',
  },
  issue: { label: 'Emitir recibo', explain: 'Se asigna el número de recibo y el PDF queda en firme.', done: 'Recibo emitido. Ya puedes descargarlo o compartirlo.' },
  cancel: {
    label: 'Cancelar pago', done: 'Pago cancelado. Ya no cuenta para el saldo.', danger: true, reason: true,
    explain: 'No se puede deshacer. Deja de contar para el saldo, pero conserva sus datos y su número. Un reembolso se hace fuera de la app.',
  },
  discard: { label: 'Descartar', explain: 'El pago se borra. Nunca contó para el saldo.', done: 'Pago descartado.', danger: true },
};
