import { IonButton, IonIcon, IonInput, IonTextarea, IonToggle } from '@ionic/react';
import { peopleOutline } from 'ionicons/icons';
import type { QuotationFormVM } from '../QuotationFormLogic';

export function CustomerSection({ vm }: { vm: QuotationFormVM }) {
  const { draft, change, saving } = vm;
  return (
    <>
      <h2>Cliente</h2>
      <IonButton type="button" fill="outline" disabled={saving} onClick={() => vm.setPicker('customer')}>
        <IonIcon slot="start" icon={peopleOutline} aria-hidden="true" />Elegir cliente guardado
      </IonButton>
      {draft.eventCustomerId !== null && (
        <p className="quo-linked">
          Se guardará en el historial de este cliente.
          <IonButton type="button" fill="clear" size="small" disabled={saving} onClick={() => change({ eventCustomerId: null })}>Desligar</IonButton>
        </p>
      )}
      <IonInput
        label="Nombre (obligatorio)" labelPlacement="stacked" fill="outline" maxlength={120} disabled={saving}
        value={draft.customerName} onIonInput={e => change({ customerName: e.detail.value ?? '' })}
      />
      <IonInput
        label="Teléfono" labelPlacement="stacked" fill="outline" type="tel" maxlength={20} disabled={saving}
        value={draft.customerPhone} onIonInput={e => change({ customerPhone: e.detail.value ?? '' })}
      />
      <IonInput
        label="WhatsApp (si es otro número)" labelPlacement="stacked" fill="outline" type="tel" maxlength={20} disabled={saving}
        value={draft.customerWhatsapp} onIonInput={e => change({ customerWhatsapp: e.detail.value ?? '' })}
      />
      <IonInput
        label="Correo" labelPlacement="stacked" fill="outline" type="email" maxlength={120} disabled={saving}
        value={draft.customerEmail} onIonInput={e => change({ customerEmail: e.detail.value ?? '' })}
      />
      <IonTextarea
        label="Dirección" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={250} disabled={saving}
        value={draft.customerAddress} onIonInput={e => change({ customerAddress: e.detail.value ?? '' })}
      />
      {draft.eventCustomerId === null && (
        <IonToggle checked={vm.registerCustomer} disabled={saving} onIonChange={e => vm.setRegisterCustomer(e.detail.checked)}>
          Guardar también en Clientes
        </IonToggle>
      )}
    </>
  );
}
