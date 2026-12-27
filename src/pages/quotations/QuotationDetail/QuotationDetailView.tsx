import { IonButton, IonIcon, IonItem, IonLabel, IonList, IonToast } from '@ionic/react';
import { cloudOfflineOutline, copyOutline, createOutline, documentTextOutline, downloadOutline, receiptOutline, shareSocialOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { BusyLabel } from '../../../components/ui/BusyLabel';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { StatusChange } from '../../../components/ui/StatusChange';
import { PAYMENT_STATUS, QUOTATION_STATUS, RECEIPT_STATUS } from '../../../components/ui/statusMaps';
import { DocumentPreview } from '../../../documents/DocumentPreview';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { PAYMENT_METHODS } from '../../../utils/paymentMethod';
import { useQuotationDetail } from './QuotationDetailLogic';
import { ACTION_COPY } from './statusCopy';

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
            <div className="rec-status">
              <StatusBadge status={q.status} map={QUOTATION_STATUS} />
              {q.status !== 'draft' && <StatusBadge status={q.paymentStatus} map={PAYMENT_STATUS} />}
            </div>
            {q.statusReason && <p className="app-note">Motivo: {q.statusReason}</p>}
            {!q.isCurrent && q.status !== 'draft' && <p className="app-note">Hay una versión más reciente de esta cotización.</p>}
            {vm.draftVersion && (
              <p className="rec-linked">
                Hay un borrador de la versión {vm.draftVersion.versionNumber}.
                <IonButton fill="clear" size="small" routerLink={`/quotations/${vm.draftVersion.quotationId}`}>Abrir</IonButton>
              </p>
            )}

            <StatusChange
              actions={vm.actions} copy={ACTION_COPY} asking={vm.asking} onAsk={vm.ask} onConfirm={() => { void vm.confirm(); }}
              reason={vm.reason} onReason={vm.setReason} reasonRequired={vm.asking === 'cancel' && q.status === 'reserved'} disabled={running}
            />

            <div className="app-actions">
              {vm.canPay && (
                <IonButton fill="outline" disabled={running} routerLink={`/quotations/${vm.id}/payment`}>
                  <IonIcon slot="start" icon={receiptOutline} aria-hidden="true" />Registrar pago
                </IonButton>
              )}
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
              <dl className="app-figures rec-figures">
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
                      <IonLabel><h3>{p.receiptNumber ?? 'Sin recibo'}</h3><p>{fmtDay(p.paymentDate)} · {PAYMENT_METHODS[p.paymentMethod]}</p></IonLabel>
                      <div slot="end" className="app-amount">
                        <strong>{fmtMXN(p.total)}</strong>
                        <StatusBadge status={p.status} map={RECEIPT_STATUS} />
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
