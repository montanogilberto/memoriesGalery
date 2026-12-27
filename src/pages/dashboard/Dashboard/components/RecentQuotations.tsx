import { IonItem, IonLabel, IonList } from '@ionic/react';
import type { QuotationSummary } from '../../../../api/quotationsApi';
import { StatusBadge } from '../../../../components/ui/StatusBadge';
import { QUOTATION_STATUS } from '../../../../components/ui/statusMaps';
import { fmtDay, fmtMXN } from '../../../../utils/format';

export function RecentQuotations({ rows }: { rows: QuotationSummary[] }) {
  return (
    <section aria-labelledby="dash-recent">
      <h2 id="dash-recent">Cotizaciones recientes</h2>
      <IonList lines="none">
        {rows.map(q => (
          <IonItem key={q.quotationId} routerLink={`/quotations/${q.quotationId}`} detail>
            <IonLabel className="ion-text-wrap">
              <h3>{q.customerName}</h3>
              <p>{q.quotationNumber}</p>
              <p>Evento: {fmtDay(q.eventDate)}</p>
            </IonLabel>
            <div slot="end" className="dash-amount">
              <strong>{fmtMXN(q.total)}</strong>
              <StatusBadge status={q.status} map={QUOTATION_STATUS} />
            </div>
          </IonItem>
        ))}
      </IonList>
    </section>
  );
}
