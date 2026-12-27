import { IonButton, IonIcon, IonToast } from '@ionic/react';
import { cloudOfflineOutline, copyOutline, createOutline, downloadOutline, receiptOutline, shareSocialOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { StatusChange } from '../../../components/ui/StatusChange';
import { RECEIPT_STATUS } from '../../../components/ui/statusMaps';
import { DocumentPreview } from '../../../documents/DocumentPreview';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { PAYMENT_METHODS } from '../../../utils/paymentMethod';
import { ACTION_COPY } from './actionCopy';
import { useReceiptDetail } from './ReceiptDetailLogic';

export function ReceiptDetailView() {
  const vm = useReceiptDetail();
  const { state, receipt: r } = vm;
  const facts = r && [
    ['Fecha del pago', fmtDay(r.paymentDate)], ['Forma de pago', PAYMENT_METHODS[r.paymentMethod]],
    ['Referencia (no se imprime)', r.paymentReference], ['Notas internas', r.notes],
  ].filter(([, value]) => value);
  return (
    <AppPage title={r?.receiptNumber ?? 'Pago'} backTo="/receipts" busy={vm.busy && state.kind === 'ready'} onRefresh={vm.load}>
      <div className="app-page app-detail">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && !r && <EmptyState icon={receiptOutline} title="Este pago no existe" />}
        {r && facts && (
          <>
            <div className="rec-status"><StatusBadge status={r.status} map={RECEIPT_STATUS} /></div>
            {r.statusReason && <p className="app-note">Motivo: {r.statusReason}</p>}
            {r.quotationNumber && (
              <p className="rec-linked">
                Cotización {r.quotationNumber}
                <IonButton fill="clear" size="small" routerLink={`/quotations/${r.quotationId}`}>Abrir</IonButton>
              </p>
            )}

            <StatusChange
              actions={vm.actions} copy={ACTION_COPY} asking={vm.asking} onAsk={vm.ask} onConfirm={() => { void vm.confirm(); }}
              reason={vm.reason} onReason={vm.setReason} reasonRequired disabled={vm.running} warning={vm.warning}
            />

            <div className="app-actions">
              {r.status === 'draft' && (
                <IonButton fill="outline" disabled={vm.running} routerLink={`/receipts/${vm.id}/edit`}>
                  <IonIcon slot="start" icon={createOutline} aria-hidden="true" />Editar
                </IonButton>
              )}
              {r.receiptNumber && (
                <IonButton fill="outline" disabled={!vm.canDownload} onClick={vm.download}>
                  <IonIcon slot="start" icon={downloadOutline} aria-hidden="true" />Descargar PDF
                </IonButton>
              )}
              {r.status === 'issued' && vm.canShare && (
                <IonButton fill="outline" onClick={() => { void vm.share(); }}>
                  <IonIcon slot="start" icon={shareSocialOutline} aria-hidden="true" />Compartir
                </IonButton>
              )}
              {r.status === 'issued' && (
                <IonButton fill="outline" onClick={() => { void vm.copyMessage(); }}>
                  <IonIcon slot="start" icon={copyOutline} aria-hidden="true" />Copiar mensaje
                </IonButton>
              )}
            </div>

            <dl className="app-figures rec-figures">
              <div><dt>Este pago</dt><dd>{fmtMXN(r.total)}</dd></div>
              {r.balance && (
                <>
                  <div><dt>Pagos anteriores</dt><dd>{fmtMXN(r.balance.previousPaid)}</dd></div>
                  <div><dt>Saldo después de este pago</dt><dd>{fmtMXN(r.balance.remainingBalance)}</dd></div>
                </>
              )}
            </dl>
            {vm.pages
              ? <DocumentPreview pages={vm.pages} label={r.receiptNumber ?? 'Vista previa del recibo'} />
              : vm.pdfFailed
                ? <EmptyState icon={cloudOfflineOutline} title="No se pudo preparar el PDF" text="Revisa tu conexión y vuelve a abrir el pago." />
                : <PageLoader text="Preparando recibo…" />}
            <section className="app-section">
              <h2>Datos del pago</h2>
              <dl className="app-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            </section>
          </>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
