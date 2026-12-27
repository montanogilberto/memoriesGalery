import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonPage, IonSelect, IonSelectOption, IonSpinner, IonTextarea,
  IonTitle, IonToast, IonToolbar,
} from '@ionic/react';
import { addOutline } from 'ionicons/icons';
import { PageLoader } from '../../../components/ui/PageLoader';
import { DocumentPreview } from '../../../documents/DocumentPreview';
import type { PaymentMethod } from '../../../api/receiptsApi';
import { fmtMXN } from '../../../utils/format';
import { PAYMENT_METHODS } from '../../../utils/paymentMethod';
import { ReceiptItemFields } from './components/ReceiptItemFields';
import { MAX_ITEMS, useReceiptForm } from './ReceiptFormLogic';

export function ReceiptFormView() {
  const vm = useReceiptForm();
  const { draft } = vm;
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="app-toolbar">
          <IonButtons slot="start"><IonBackButton defaultHref="/receipts" text="" aria-label="Volver" /></IonButtons>
          <IonTitle>Nuevo recibo</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="app-page app-columns">
          <form className="app-form" noValidate onSubmit={e => { e.preventDefault(); void vm.save(); }}>
            <h2>Cliente</h2>
            <IonInput
              label="Nombre (obligatorio)" labelPlacement="stacked" fill="outline" maxlength={120} disabled={vm.saving}
              value={draft.customerName} onIonInput={e => vm.setField('customerName', e.detail.value ?? '')}
            />
            <IonInput
              label="Teléfono" labelPlacement="stacked" fill="outline" type="tel" maxlength={20} disabled={vm.saving}
              value={draft.customerPhone} onIonInput={e => vm.setField('customerPhone', e.detail.value ?? '')}
            />
            <IonTextarea
              label="Dirección" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={250} disabled={vm.saving}
              value={draft.customerAddress} onIonInput={e => vm.setField('customerAddress', e.detail.value ?? '')}
            />
            <IonInput
              label="Fecha del recibo" labelPlacement="stacked" fill="outline" type="date" disabled={vm.saving}
              value={draft.receiptDate} onIonInput={e => vm.setField('receiptDate', e.detail.value ?? '')}
            />

            <h2>Pago</h2>
            <IonSelect
              label="Forma de pago (obligatoria)" labelPlacement="stacked" fill="outline" interface="popover" placeholder="Elegir" disabled={vm.saving}
              value={draft.paymentMethod} onIonChange={e => vm.setPaymentMethod(e.detail.value as PaymentMethod)}
            >
              {Object.entries(PAYMENT_METHODS).map(([value, label]) => <IonSelectOption key={value} value={value}>{label}</IonSelectOption>)}
            </IonSelect>
            {draft.paymentMethod && draft.paymentMethod !== 'cash' && (
              <IonInput
                label={draft.paymentMethod === 'transfer' ? 'Clave de rastreo' : 'Autorización o referencia'} labelPlacement="stacked" fill="outline"
                maxlength={60} disabled={vm.saving} value={draft.paymentReference}
                helperText={draft.paymentMethod === 'transfer' ? 'Completa. No escribas la CLABE. No se imprime.' : 'Nunca el número de tarjeta. No se imprime.'}
                onIonInput={e => vm.setField('paymentReference', e.detail.value ?? '')}
              />
            )}

            <h2>Conceptos</h2>
            {draft.items.map((item, i) => (
              <ReceiptItemFields
                key={item.key} item={item} position={i + 1} disabled={vm.saving}
                onChange={change => vm.setItem(item.key, change)}
                onRemove={draft.items.length > 1 ? () => vm.removeItem(item.key) : undefined}
              />
            ))}
            <IonButton fill="outline" type="button" onClick={vm.addItem} disabled={vm.saving || draft.items.length >= MAX_ITEMS}>
              <IonIcon slot="start" icon={addOutline} aria-hidden="true" />Agregar concepto
            </IonButton>

            <p className="app-total"><span>Total</span><strong>{fmtMXN(vm.total)}</strong></p>
            <IonButton type="submit" expand="block" size="large" disabled={vm.saving}>
              {vm.saving ? <><IonSpinner name="crescent" /><span className="app-busy">Guardando…</span></> : 'Guardar recibo'}
            </IonButton>
          </form>

          <section aria-labelledby="app-preview">
            <h2 id="app-preview">Vista previa</h2>
            {vm.pages
              ? <DocumentPreview pages={vm.pages} label="Vista previa del recibo" />
              : vm.pdfFailed
                ? <p>No se pudo cargar la vista previa. Puedes guardar el recibo de todos modos.</p>
                : <PageLoader text="Preparando vista previa…" />}
          </section>
        </div>
        <IonToast {...vm.toastProps} />
      </IonContent>
    </IonPage>
  );
}
