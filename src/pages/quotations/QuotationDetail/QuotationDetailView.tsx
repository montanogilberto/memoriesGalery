import { IonButton, IonIcon, IonItem, IonLabel, IonList, IonToast } from '@ionic/react';
import { cloudOfflineOutline, copyOutline, createOutline, documentTextOutline, downloadOutline, shareSocialOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { BusyLabel } from '../../../components/ui/BusyLabel';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { PAYMENT_STATUS, QUOTATION_STATUS, RECEIPT_STATUS } from '../../../components/ui/statusMaps';
import { DocumentPreview } from '../../../documents/DocumentPreview';
import { receiptFolio } from '../../../documents/receiptDocument';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { StatusChange } from './components/StatusChange';
import { useQuotationDetail } from './QuotationDetailLogic';

export function QuotationDetailView() {
  const vm = useQuotationDetail();
  const { state, quotation: q } = vm;
  const running = vm.running !== null;
  return (
    <AppPage title={q?.quotationNumber ?? 'Cotización'} backTo="/quotations" busy={vm.busy && state.kind === 'ready'} onRefresh={vm.load}>
      <div className="app-page app-detail">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && !q && <EmptyState icon={documentTextOutline} title="Esta cotización no existe" />}
        {q && (
          <>
            <div className="quo-status">
              <StatusBadge status={q.status} map={QUOTATION_STATUS} />
              {q.status !== 'draft' && <StatusBadge status={q.paymentStatus} map={PAYMENT_STATUS} />}
            </div>
            {q.statusReason && <p className="app-note">Motivo: {q.statusReason}</p>}
            {!q.isCurrent && q.status !== 'draft' && <p className="app-note">Hay una versión más reciente de esta cotización.</p>}
            {vm.draftVersion && (
              <p className="quo-linked">
                Hay un borrador de la versión {vm.draftVersion.versionNumber}.
                <IonButton fill="clear" size="small" routerLink={`/quotations/${vm.draftVersion.quotationId}`}>Abrir</IonButton>
              </p>
            )}

            <StatusChange vm={vm} />

            <div className="app-actions">
              {q.status === 'draft' && (
                <IonButton fill="outline" disabled={running} routerLink={`/quotations/${vm.id}/edit`}>
                  <IonIcon slot="start" icon={createOutline} aria-hidden="true" />Editar
                </IonButton>
              )}
              <IonButton fill="outline" disabled={!vm.pages} onClick={vm.download}>
                <IonIcon slot="start" icon={downloadOutline} aria-hidden="true" />{q.status === 'draft' ? 'Descargar borrador' : 'Descargar PDF'}
              </IonButton>
              {q.status !== 'draft' && vm.canShare && (
                <IonButton fill="outline" onClick={() => { void vm.share(); }}>
                  <IonIcon slot="start" icon={shareSocialOutline} aria-hidden="true" />Compartir
                </IonButton>
              )}
              {q.status !== 'draft' && (
                <IonButton fill="outline" onClick={() => { void vm.copyMessage(); }}>
                  <IonIcon slot="start" icon={copyOutline} aria-hidden="true" />Copiar mensaje
                </IonButton>
              )}
              {vm.canVersion && (
                <IonButton fill="clear" disabled={running} onClick={() => { void vm.copyAs('version'); }}>
                  <BusyLabel busy={vm.running === 'version'} busyText="Creando…">Nueva versión</BusyLabel>
                </IonButton>
              )}
              <IonButton fill="clear" disabled={running} onClick={() => { void vm.copyAs('duplicate'); }}>
                <BusyLabel busy={vm.running === 'duplicate'} busyText="Duplicando…">Duplicar</BusyLabel>
              </IonButton>
            </div>

            {q.status !== 'draft' && (
              <dl className="app-figures quo-figures">
                <div><dt>Total acordado</dt><dd>{fmtMXN(q.agreedTotal)}</dd></div>
                <div><dt>Pagado</dt><dd>{fmtMXN(q.paidAmount)}</dd></div>
                <div><dt>Por pagar</dt><dd>{fmtMXN(q.balanceDue)}</dd></div>
              </dl>
            )}
            {vm.pages
              ? <DocumentPreview pages={vm.pages} label={q.quotationNumber} />
              : vm.pdfFailed
                ? <EmptyState icon={cloudOfflineOutline} title="No se pudo preparar el PDF" text="Revisa tu conexión y vuelve a abrir la cotización." />
                : <PageLoader text="Preparando cotización…" />}

            {q.notes && <section className="app-section"><h2>Notas internas</h2><p className="app-note">{q.notes}</p></section>}
            {q.payments.length > 0 && (
              <section className="app-section">
                <h2>Pagos</h2>
                <IonList lines="none">
                  {q.payments.map(p => (
                    <IonItem key={p.paymentReceiptId} routerLink={`/receipts/${p.paymentReceiptId}`} detail>
                      <IonLabel><h3>Recibo {receiptFolio(p.receiptNumber)}</h3><p>{fmtDay(p.paymentDate)}</p></IonLabel>
                      <div slot="end" className="app-amount">
                        <strong>{fmtMXN(p.total)}</strong>
                        <StatusBadge status={p.cancelled ? 'cancelled' : 'issued'} map={RECEIPT_STATUS} />
                      </div>
                    </IonItem>
                  ))}
                </IonList>
              </section>
            )}
            {q.versions.length > 1 && (
              <section className="app-section">
                <h2>Versiones</h2>
                <IonList lines="none">
                  {q.versions.map(v => (
                    <IonItem key={v.quotationId} routerLink={v.quotationId === vm.id ? undefined : `/quotations/${v.quotationId}`} detail={v.quotationId !== vm.id}>
                      <IonLabel>Versión {v.versionNumber}{v.quotationId === vm.id && ' (esta)'}</IonLabel>
                      <div slot="end"><StatusBadge status={v.status} map={QUOTATION_STATUS} /></div>
                    </IonItem>
                  ))}
                </IonList>
              </section>
            )}
          </>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
