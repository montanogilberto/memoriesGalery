import { IonButton, IonIcon, IonInput, IonItem, IonLabel, IonList, IonSearchbar, IonSelect, IonSelectOption, IonToast } from '@ionic/react';
import { addOutline, receiptOutline } from 'ionicons/icons';
import type { ReceiptStatus } from '../../../api/receiptsApi';
import { AppPage } from '../../../components/ui/AppPage';
import { EmptyState } from '../../../components/ui/EmptyState';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { RECEIPT_STATUS } from '../../../components/ui/statusMaps';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { PAYMENT_METHODS } from '../../../utils/paymentMethod';
import { useReceipts } from './ReceiptsLogic';

export function ReceiptsView() {
  const vm = useReceipts();
  const { state, filter } = vm;
  return (
    <AppPage title="Recibos de pago" busy={vm.busy && state.kind === 'ready'} onRefresh={vm.load}>
      <div className="app-page app-list">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && (
          <>
            <IonButton routerLink="/receipts/new"><IonIcon slot="start" icon={addOutline} aria-hidden="true" />Registrar pago</IonButton>
            <div className="app-tools">
              <IonSearchbar
                placeholder="Cliente, recibo o cotización" aria-label="Buscar por cliente, recibo o cotización" debounce={300} maxlength={80}
                value={filter.search ?? ''} onIonInput={e => vm.setFilter({ search: e.detail.value ?? '' })}
              />
              <div className="app-tools rec-filters">
                <IonSelect
                  label="Estado" labelPlacement="stacked" fill="outline" interface="popover" value={filter.status ?? 'all'}
                  onIonChange={e => vm.setFilter({ status: e.detail.value === 'all' ? undefined : (e.detail.value as ReceiptStatus) })}
                >
                  <IonSelectOption value="all">Todos</IonSelectOption>
                  {Object.entries(RECEIPT_STATUS).map(([value, { label }]) => <IonSelectOption key={value} value={value}>{label}</IonSelectOption>)}
                </IonSelect>
                <div className="rec-pair">
                  <IonInput
                    label="Pagado desde" labelPlacement="stacked" fill="outline" type="date" max={filter.dateTo}
                    value={filter.dateFrom ?? ''} onIonInput={e => vm.setFilter({ dateFrom: e.detail.value ?? '' })}
                  />
                  <IonInput
                    label="Pagado hasta" labelPlacement="stacked" fill="outline" type="date" min={filter.dateFrom}
                    value={filter.dateTo ?? ''} onIonInput={e => vm.setFilter({ dateTo: e.detail.value ?? '' })}
                  />
                </div>
              </div>
            </div>
            {state.data.rows.length === 0 && (
              <EmptyState
                icon={receiptOutline} title={vm.filtered ? 'Sin resultados' : 'Todavía no hay pagos'}
                action={vm.filtered ? <IonButton fill="outline" onClick={vm.clear}>Quitar filtros</IonButton> : undefined}
              />
            )}
            {state.data.rows.length > 0 && (
              <IonList lines="none">
                {state.data.rows.map(r => (
                  <IonItem key={r.paymentReceiptId} routerLink={`/receipts/${r.paymentReceiptId}`} detail>
                    <IonLabel className="ion-text-wrap">
                      <h3>{r.customerName}</h3>
                      <p>{r.receiptNumber ?? 'Sin recibo'}</p>
                      <p>{fmtDay(r.paymentDate)} · {PAYMENT_METHODS[r.paymentMethod]}</p>
                      {r.quotationNumber && <p>Cotización {r.quotationNumber}</p>}
                    </IonLabel>
                    <div slot="end" className="app-amount">
                      <strong>{fmtMXN(r.total)}</strong>
                      <StatusBadge status={r.status} map={RECEIPT_STATUS} />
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
