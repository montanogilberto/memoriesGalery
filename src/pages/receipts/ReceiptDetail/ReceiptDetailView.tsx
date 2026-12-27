import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonSpinner, IonTitle, IonToast, IonToolbar,
} from '@ionic/react';
import { cloudOfflineOutline, constructOutline, downloadOutline, receiptOutline, shareSocialOutline } from 'ionicons/icons';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { DocumentPreview } from '../../../documents/DocumentPreview';
import { receiptFolio } from '../../../documents/receiptDocument';
import { PAYMENT_METHODS } from '../../../utils/paymentMethod';
import { useReceiptDetail } from './ReceiptDetailLogic';

export function ReceiptDetailView() {
  const vm = useReceiptDetail();
  const { state } = vm;
  const title = state.kind === 'ready' ? `Recibo ${receiptFolio(state.receipt.receiptNumber)}` : 'Recibo';
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="app-toolbar">
          <IonButtons slot="start"><IonBackButton defaultHref="/receipts" text="" aria-label="Volver" /></IonButtons>
          <IonTitle>{title}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="app-page app-detail">
          {state.kind === 'loading' && <PageLoader text="Cargando recibo…" />}
          {state.kind === 'missing' && <EmptyState icon={receiptOutline} title="Este recibo no existe" />}
          {state.kind === 'unavailable' && <EmptyState icon={constructOutline} title="Los recibos aún no están conectados" />}
          {state.kind === 'error' && (
            <EmptyState
              icon={cloudOfflineOutline} title="No se pudo cargar el recibo"
              action={<IonButton onClick={() => { void vm.load(); }}>Reintentar</IonButton>}
            />
          )}
          {state.kind === 'ready' && (
            <>
              <div className="app-actions">
                <IonButton onClick={vm.download} disabled={!vm.pages}>
                  <IonIcon slot="start" icon={downloadOutline} aria-hidden="true" />Descargar PDF
                </IonButton>
                {vm.canShare && (
                  <IonButton fill="outline" onClick={() => { void vm.share(); }}>
                    <IonIcon slot="start" icon={shareSocialOutline} aria-hidden="true" />Compartir
                  </IonButton>
                )}
                {state.receipt.status === 'issued' && (
                  <IonButton fill="clear" color="danger" onClick={vm.askCancel} disabled={vm.cancelling}>
                    {vm.cancelling ? <><IonSpinner name="crescent" /><span className="app-busy">Cancelando…</span></> : 'Cancelar recibo'}
                  </IonButton>
                )}
              </div>
              {vm.pages
                ? <DocumentPreview pages={vm.pages} label={title} />
                : vm.pdfFailed
                  ? <EmptyState icon={cloudOfflineOutline} title="No se pudo preparar el PDF" text="Revisa tu conexión y vuelve a abrir el recibo." />
                  : <PageLoader text="Preparando recibo…" />}
              <section className="app-section">
                <h2>Pago</h2>
                <dl className="app-facts">
                  <div><dt>Forma de pago</dt><dd>{PAYMENT_METHODS[state.receipt.paymentMethod]}</dd></div>
                  {state.receipt.paymentReference && <div><dt>Referencia (no se imprime)</dt><dd>{state.receipt.paymentReference}</dd></div>}
                </dl>
              </section>
            </>
          )}
        </div>
        <IonToast {...vm.toastProps} />
        <IonToast {...vm.confirmProps} />
      </IonContent>
    </IonPage>
  );
}
