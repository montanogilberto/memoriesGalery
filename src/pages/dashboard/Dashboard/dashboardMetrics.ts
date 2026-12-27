import type { QuotationStatus, QuotationSummary } from '../../../api/quotationsApi';

const WON: readonly QuotationStatus[] = ['accepted', 'reserved', 'completed'];
const UPCOMING: readonly QuotationStatus[] = ['accepted', 'reserved'];

const sum = (values: number[]): number => Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100;

export function dashboardMetrics(all: QuotationSummary[], today: string) {
  const thisMonth = all.filter(q => q.createdDate.startsWith(today.slice(0, 7)));
  return {
    count: all.length,
    createdThisMonth: thisMonth.length,
    awaitingReply: all.filter(q => q.status === 'sent').length,
    /** Total de las creadas este mes que el cliente ya aceptó. */
    wonThisMonth: sum(thisMonth.filter(q => WON.includes(q.status)).map(q => q.total)),
    /** Saldo de eventos reservados: el anticipo ya se recibió, falta el resto. */
    balanceDue: sum(all.filter(q => q.status === 'reserved').map(q => q.remainingBalance)),
    recent: [...all]
      .sort((a, b) => b.createdDate.localeCompare(a.createdDate) || b.quotationId - a.quotationId)
      .slice(0, 6),
    upcoming: all
      .filter((q): q is QuotationSummary & { eventDate: string } =>
        q.eventDate !== null && q.eventDate >= today && UPCOMING.includes(q.status))
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
      .slice(0, 5),
  };
}

export type DashboardMetrics = ReturnType<typeof dashboardMetrics>;
