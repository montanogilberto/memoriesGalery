import { IonItem, IonLabel, IonList } from '@ionic/react';
import { StatusBadge } from '../../../../components/ui/StatusBadge';
import { QUOTATION_STATUS } from '../../../../components/ui/statusMaps';
import { fmtDay } from '../../../../utils/format';
import type { DashboardMetrics } from '../dashboardMetrics';

export function UpcomingEvents({ events }: { events: DashboardMetrics['upcoming'] }) {
  return (
    <section aria-labelledby="dash-events">
      <h2 id="dash-events">Próximos eventos</h2>
      {events.length === 0
        ? <p className="dash-none">No hay eventos aceptados ni reservados.</p>
        : (
          <IonList lines="none">
            {events.map(q => (
              <IonItem key={q.quotationId} routerLink={`/quotations/${q.quotationId}`} detail>
                <IonLabel className="ion-text-wrap">
                  <h3>{fmtDay(q.eventDate)}</h3>
                  <p>{q.customerName}</p>
                </IonLabel>
                <div slot="end"><StatusBadge status={q.status} map={QUOTATION_STATUS} /></div>
              </IonItem>
            ))}
          </IonList>
        )}
    </section>
  );
}
