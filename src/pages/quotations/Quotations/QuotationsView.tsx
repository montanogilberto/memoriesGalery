import { IonButton, IonIcon, IonInput, IonItem, IonLabel, IonList, IonSearchbar, IonSelect, IonSelectOption, IonToast } from '@ionic/react';
import { addOutline, documentTextOutline } from 'ionicons/icons';
import type { QuotationStatus } from '../../../api/quotationsApi';
import { AppPage } from '../../../components/ui/AppPage';
import { EmptyState } from '../../../components/ui/EmptyState';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { PAYMENT_STATUS, QUOTATION_STATUS } from '../../../components/ui/statusMaps';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { useQuotations } from './QuotationsLogic';

/** El estado de pago solo dice algo cuando el cliente ya aceptó o ya pagó. */
const showsPayment = (q: { status: QuotationStatus; paidAmount: number }) =>
  q.paidAmount > 0 || ['accepted', 'reserved', 'completed'].includes(q.status);

export function QuotationsView() {
  const vm = useQuotations();
  const { state, filter } = vm;
  return (
    <AppPage title="Cotizaciones" busy={vm.busy && state.kind === 'ready'} onRefresh={vm.load}>
      <div className="app-page app-list">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && (
          <>
            <IonButton routerLink="/quotations/new"><IonIcon slot="start" icon={addOutline} aria-hidden="true" />Nueva cotización</IonButton>
            <div className="app-tools">
              <IonSearchbar
                placeholder="Buscar por cliente o número" aria-label="Buscar por cliente o número" debounce={300} maxlength={80}
                value={filter.search ?? ''} onIonInput={e => vm.setFilter({ search: e.detail.value ?? '' })}
              />
              <div className="app-tools rec-filters">
                <IonSelect
                  label="Estado" labelPlacement="stacked" fill="outline" interface="popover" value={filter.status ?? 'all'}
                  onIonChange={e => vm.setFilter({ status: e.detail.value === 'all' ? undefined : (e.detail.value as QuotationStatus) })}
                >
                  <IonSelectOption value="all">Todos</IonSelectOption>
                  {Object.entries(QUOTATION_STATUS).map(([value, { label }]) => <IonSelectOption key={value} value={value}>{label}</IonSelectOption>)}
                </IonSelect>
                <div className="rec-pair">
                  <IonInput
                    label="Creada desde" labelPlacement="stacked" fill="outline" type="date" max={filter.dateTo}
                    value={filter.dateFrom ?? ''} onIonInput={e => vm.setFilter({ dateFrom: e.detail.value ?? '' })}
                  />
                  <IonInput
                    label="Creada hasta" labelPlacement="stacked" fill="outline" type="date" min={filter.dateFrom}
                    value={filter.dateTo ?? ''} onIonInput={e => vm.setFilter({ dateTo: e.detail.value ?? '' })}
                  />
                </div>
              </div>
            </div>
            {state.data.rows.length === 0 && (
              <EmptyState
                icon={documentTextOutline} title={vm.filtered ? 'Sin resultados' : 'Todavía no hay cotizaciones'}
                action={vm.filtered ? <IonButton fill="outline" onClick={vm.clear}>Quitar filtros</IonButton> : undefined}
              />
            )}
            {state.data.rows.length > 0 && (
              <IonList lines="none">
                {state.data.rows.map(q => (
                  <IonItem key={q.quotationId} routerLink={`/quotations/${q.quotationId}`} detail>
                    <IonLabel className="ion-text-wrap">
                      <h3>{q.customerName}</h3>
                      <p>{q.quotationNumber}{q.versionNumber > 1 && ` · v${q.versionNumber}`}</p>
                      <p>Creada: {fmtDay(q.createdDate)}</p>
                      <p>Evento: {fmtDay(q.eventDate)}</p>
                      <p>Anticipo {fmtMXN(q.deposit)} · Por pagar {fmtMXN(q.balanceDue)}</p>
                    </IonLabel>
                    <div slot="end" className="app-amount">
                      <strong>{fmtMXN(q.total)}</strong>
                      <StatusBadge status={q.status} map={QUOTATION_STATUS} />
                      {showsPayment(q) && <StatusBadge status={q.paymentStatus} map={PAYMENT_STATUS} />}
                    </div>
                  </IonItem>
                ))}
              </IonList>
            )}
            {state.data.totalCount > state.data.rows.length && (
              <p className="app-note">Se muestran {state.data.rows.length} de {state.data.totalCount}. Usa la búsqueda o los filtros.</p>
            )}
          </>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
