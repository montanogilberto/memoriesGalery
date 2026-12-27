import { IonButton, IonIcon, IonTextarea, IonToast } from '@ionic/react';
import { addOutline, lockClosedOutline, receiptOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { BusyLabel } from '../../../components/ui/BusyLabel';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { PickerModal } from '../../../components/ui/PickerModal';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { DocumentPreview } from '../../../documents/DocumentPreview';
import { AmountsSection } from './components/AmountsSection';
import { PayerSection } from './components/PayerSection';
import { PaymentSection } from './components/PaymentSection';
import { ReceiptItemFields } from './components/ReceiptItemFields';
import { MAX_ITEMS, useReceiptForm } from './ReceiptFormLogic';

export function ReceiptFormView() {
  const vm = useReceiptForm();
  const { draft, state, saving } = vm;
  return (
    <AppPage title={vm.title} backTo={vm.backTo}>
      <div className="app-page app-columns">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && state.data === 'missing' && <EmptyState icon={receiptOutline} title="Este pago no existe" />}
        {state.kind === 'ready' && state.data === 'locked' && (
          <EmptyState icon={lockClosedOutline} title="Este pago ya no se edita" text="Ya se confirmó. Si tiene un error, se cancela y se registra otro." />
        )}
        {state.kind === 'ready' && state.data === 'unpayable' && (
          <EmptyState icon={lockClosedOutline} title="Esta cotización no admite pagos" text="El cliente debe aceptarla primero, o ya está pagada." />
        )}
        {state.kind === 'ready' && state.data === 'editable' && (
          <>
            <form className="app-form" noValidate onSubmit={e => { e.preventDefault(); vm.submit(); }}>
              <PayerSection vm={vm} />
              <PaymentSection vm={vm} />

              <h2>Conceptos</h2>
              {draft.items.map((item, i) => (
                <ReceiptItemFields
                  key={item.key} item={item} position={i + 1} disabled={saving} onChange={fields => vm.setItem(item.key, fields)}
                  onRemove={draft.items.length > 1 ? () => vm.removeItem(item.key) : undefined}
                />
              ))}
              <IonButton fill="outline" type="button" onClick={vm.addItem} disabled={saving || draft.items.length >= MAX_ITEMS}>
                <IonIcon slot="start" icon={addOutline} aria-hidden="true" />Agregar concepto
              </IonButton>
              <AmountsSection vm={vm} />

              <IonTextarea
                label="Notas internas" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={1000} disabled={saving}
                helperText="No se imprimen ni se comparten." value={draft.notes} onIonInput={e => vm.change({ notes: e.detail.value ?? '' })}
              />
              <IonButton type="submit" expand="block" size="large" disabled={saving}>
                <BusyLabel busy={saving} busyText="Guardando…">Guardar pago</BusyLabel>
              </IonButton>
            </form>

            <section aria-labelledby="receipt-preview">
              <h2 id="receipt-preview">Vista previa</h2>
              {vm.pages
                ? <DocumentPreview pages={vm.pages} label="Vista previa del recibo" />
                : vm.pdfFailed
                  ? <p>No se pudo cargar la vista previa. Puedes guardar el pago de todos modos.</p>
                  : <PageLoader text="Preparando vista previa…" />}
            </section>
          </>
        )}
      </div>
      <PickerModal
        isOpen={vm.picker === 'quotation'} title="Cotizaciones por pagar" placeholder="Buscar por cliente o número"
        search={vm.searchQuotations} onPick={vm.pickQuotation} onClose={() => vm.setPicker(null)}
      />
      <PickerModal
        isOpen={vm.picker === 'customer'} title="Clientes" placeholder="Buscar por nombre o teléfono"
        search={vm.searchCustomers} onPick={vm.pickCustomer} onClose={() => vm.setPicker(null)}
      />
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
