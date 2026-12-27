import {
  IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonMenuButton, IonPage,
  IonRefresher, IonRefresherContent, IonTitle, IonToast, IonToolbar,
} from '@ionic/react';
import { addOutline, cloudOfflineOutline, constructOutline, receiptOutline } from 'ionicons/icons';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { RECEIPT_STATUS } from '../../../components/ui/statusMaps';
import { receiptFolio } from '../../../documents/receiptDocument';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { useReceipts } from './ReceiptsLogic';

export function ReceiptsView() {
  const vm = useReceipts();
  const { state } = vm;
  const newButton = (
    <IonButton routerLink="/receipts/new"><IonIcon slot="start" icon={addOutline} aria-hidden="true" />Nuevo recibo</IonButton>
  );
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="app-toolbar">
          <IonButtons slot="start"><IonMenuButton aria-label="Menú" /></IonButtons>
          <IonTitle>Recibos de pago</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={e => { void vm.load().finally(() => e.detail.complete()); }}>
          <IonRefresherContent />
        </IonRefresher>
        <div className="app-page app-list">
          {state.kind === 'loading' && <PageLoader text="Cargando recibos…" />}
          {state.kind === 'unavailable' && (
            <EmptyState
              icon={constructOutline} title="Los recibos aún no están conectados"
              text="Cuando el módulo esté listo en el servidor, aquí podrás crearlos y consultarlos."
            />
          )}
          {state.kind === 'error' && (
            <EmptyState
              icon={cloudOfflineOutline} title="No se pudieron cargar los recibos"
              text="Revisa tu conexión e intenta de nuevo."
              action={<IonButton onClick={() => { void vm.load(); }}>Reintentar</IonButton>}
            />
          )}
          {state.kind === 'ready' && state.rows.length === 0 && (
            <EmptyState icon={receiptOutline} title="Todavía no hay recibos" action={newButton} />
          )}
          {state.kind === 'ready' && state.rows.length > 0 && (
            <>
              {newButton}
              <IonList lines="none">
                {state.rows.map(r => (
                  <IonItem key={r.paymentReceiptId} routerLink={`/receipts/${r.paymentReceiptId}`} detail>
                    <IonLabel className="ion-text-wrap">
                      <h3>{r.customerName}</h3>
                      <p>Recibo {receiptFolio(r.receiptNumber)}</p>
                      <p>{fmtDay(r.receiptDate)}</p>
                    </IonLabel>
                    <div slot="end" className="app-amount">
                      <strong>{fmtMXN(r.total)}</strong>
                      <StatusBadge status={r.status} map={RECEIPT_STATUS} />
                    </div>
                  </IonItem>
                ))}
              </IonList>
            </>
          )}
        </div>
        <IonToast {...vm.toastProps} />
      </IonContent>
    </IonPage>
  );
}
