import type { StatusAction } from '../../../api/quotationsApi';

/** Texto de cada cambio de estado: botón, explicación antes de confirmar y aviso al terminar. */
export const ACTION_COPY: Record<StatusAction, { label: string; explain: string; done: string; danger?: boolean; reason?: boolean }> = {
  send: {
    label: 'Marcar como enviada', done: 'Cotización enviada. Ya puedes descargarla o compartirla.',
    explain: 'El PDF queda en firme y ya no se edita; un cambio después será una versión nueva. La app no la manda sola: tú la compartes.',
  },
  accept: { label: 'El cliente aceptó', explain: 'La cotización pasa a Aceptada.', done: 'Cotización aceptada.' },
  reserve: { label: 'Reservar fecha', explain: 'Se aparta la fecha del evento. Requiere un pago confirmado.', done: 'Fecha reservada.' },
  complete: { label: 'Evento realizado', explain: 'La cotización queda Completada. No se puede deshacer.', done: 'Cotización completada.' },
  reject: { label: 'El cliente la rechazó', explain: 'La cotización pasa a Rechazada.', done: 'Cotización rechazada.', danger: true, reason: true },
  cancel: {
    label: 'Cancelar cotización', done: 'Cotización cancelada.', danger: true, reason: true,
    explain: 'No se puede deshacer. Los pagos recibidos conservan su historial; un reembolso se hace fuera de la app.',
  },
  discard_draft: { label: 'Descartar borrador', explain: 'No se puede deshacer.', done: 'Borrador descartado.', danger: true },
};
