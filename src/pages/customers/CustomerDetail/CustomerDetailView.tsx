import { IonBadge, IonButton, IonIcon, IonItem, IonLabel, IonList, IonToast } from '@ionic/react';
import { createOutline, personOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { BusyLabel } from '../../../components/ui/BusyLabel';
import { EmptyState } from '../../../components/ui/EmptyState';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { QUOTATION_STATUS, RECEIPT_STATUS } from '../../../components/ui/statusMaps';
import { receiptFolio } from '../../../documents/receiptDocument';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { useCustomerDetail } from './CustomerDetailLogic';

export function CustomerDetailView() {
  const vm = useCustomerDetail();
  const { state } = vm;
  const data = state.kind === 'ready' ? state.data : null;
  const facts = data && [
    ['Teléfono', data.customer.phone], ['WhatsApp', data.customer.whatsapp], ['Correo', data.customer.email],
    ['Dirección', data.customer.address], ['Cliente desde', fmtDay(data.customer.createdDate)], ['Notas internas', data.customer.notes],
  ].filter(([, value]) => value);
  const figures = data && [
    ['Total cotizado', fmtMXN(data.summary.totalQuoted)], ['Total recibido', fmtMXN(data.summary.totalReceived)],
    ['Saldo pendiente', fmtMXN(data.summary.outstandingBalance)],
    ['Cotizaciones enviadas', data.summary.quotationCount], ['Pagos', data.summary.paymentCount],
  ];
  return (
    <AppPage title={data?.customer.name ?? 'Cliente'} backTo="/customers" busy={vm.busy && state.kind === 'ready'} onRefresh={vm.load}>
      <div className="app-page app-detail">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && !data && <EmptyState icon={personOutline} title="Este cliente no existe" />}
        {data && facts && figures && (
          <>
            <div className="app-actions">
              <IonButton routerLink={`/customers/${vm.id}/edit`}>
                <IonIcon slot="start" icon={createOutline} aria-hidden="true" />Editar
              </IonButton>
              {vm.canManage && (
                <IonButton fill="clear" color="medium" disabled={vm.changing} onClick={() => { void vm.setActive(!data.customer.isActive); }}>
                  <BusyLabel busy={vm.changing} busyText="Guardando…">{data.customer.isActive ? 'Desactivar' : 'Activar'}</BusyLabel>
                </IonButton>
              )}
              {!data.customer.isActive && <IonBadge color="medium">Inactivo</IonBadge>}
            </div>
            <dl className="app-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <dl className="app-figures">{figures.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>

            <section className="app-section">
              <h2>Cotizaciones</h2>
              {data.quotations.length === 0 && <p className="app-note">Todavía no tiene cotizaciones.</p>}
              <IonList lines="none">
                {data.quotations.map(q => (
                  <IonItem key={q.quotationId} routerLink={`/quotations/${q.quotationId}`} detail>
                    <IonLabel className="ion-text-wrap"><h3>{q.quotationNumber}</h3><p>{fmtDay(q.createdDate)}</p></IonLabel>
                    <div slot="end" className="app-amount"><strong>{fmtMXN(q.total)}</strong><StatusBadge status={q.status} map={QUOTATION_STATUS} /></div>
                  </IonItem>
                ))}
              </IonList>
            </section>
            <section className="app-section">
              <h2>Recibos de pago</h2>
              {data.receipts.length === 0 && <p className="app-note">Todavía no tiene recibos.</p>}
              <IonList lines="none">
                {data.receipts.map(r => (
                  <IonItem key={r.paymentReceiptId} routerLink={`/receipts/${r.paymentReceiptId}`} detail>
                    <IonLabel className="ion-text-wrap"><h3>Recibo {receiptFolio(r.receiptNumber)}</h3><p>{fmtDay(r.receiptDate)}</p></IonLabel>
                    <div slot="end" className="app-amount"><strong>{fmtMXN(r.total)}</strong><StatusBadge status={r.status} map={RECEIPT_STATUS} /></div>
                  </IonItem>
                ))}
              </IonList>
            </section>
          </>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
