import type { Quotation, QuotationStatus, StatusAction } from '../api/quotationsApi';

/** Transiciones de la versión en vigor. El backend las vuelve a validar. */
export const TRANSITIONS: Record<Exclude<StatusAction, 'send' | 'discard_draft'>, { from: QuotationStatus[]; to: QuotationStatus }> = {
  accept: { from: ['sent'], to: 'accepted' },
  reject: { from: ['sent', 'accepted'], to: 'rejected' },
  reserve: { from: ['accepted'], to: 'reserved' },
  complete: { from: ['reserved'], to: 'completed' },
  cancel: { from: ['sent', 'accepted', 'reserved'], to: 'cancelled' },
};

type Row = Pick<Quotation, 'status' | 'isCurrent'>;

/** Acciones que se ofrecen, en orden de uso. Cancelar una reservada es solo de administrador o gerente. */
export function statusActions(q: Row, canManage: boolean): StatusAction[] {
  if (q.status === 'draft') return ['send', 'discard_draft'];
  if (!q.isCurrent) return [];
  return (['accept', 'reserve', 'complete', 'reject', 'cancel'] as const)
    .filter(a => TRANSITIONS[a].from.includes(q.status) && (a !== 'cancel' || q.status !== 'reserved' || canManage));
}

export const canCreateVersion = (q: Row): boolean => q.isCurrent && ['sent', 'accepted', 'rejected'].includes(q.status);
