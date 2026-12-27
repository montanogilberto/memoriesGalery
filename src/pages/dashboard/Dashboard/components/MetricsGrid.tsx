import { fmtMXN } from '../../../../utils/format';
import type { DashboardMetrics } from '../dashboardMetrics';

export function MetricsGrid({ metrics }: { metrics: DashboardMetrics }) {
  const items = [
    ['Creadas este mes', String(metrics.createdThisMonth)],
    ['Esperan respuesta', String(metrics.awaitingReply)],
    ['Aceptado este mes', fmtMXN(metrics.wonThisMonth)],
    ['Por cobrar de reservas', fmtMXN(metrics.balanceDue)],
  ];
  return (
    <dl className="dash-metrics">
      {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
