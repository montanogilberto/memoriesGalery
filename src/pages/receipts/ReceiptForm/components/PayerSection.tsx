import { IonButton, IonIcon, IonInput, IonTextarea } from '@ionic/react';
import { documentTextOutline, peopleOutline } from 'ionicons/icons';
import type { ReceiptFormVM } from '../ReceiptFormLogic';

/** De qué cotización es el pago (opcional) y los datos del cliente que se imprimen. */
export function PayerSection({ vm }: { vm: ReceiptFormVM }) {
  const { draft, change, saving, linked } = vm;
  return (
    <>
      <h2>Cotización</h2>
      {linked ? (
        <p className="rec-linked">
          {linked.quotationNumber}
          <IonButton type="button" fill="clear" size="small" disabled={saving} onClick={vm.unlink}>Desligar</IonButton>
        </p>
      ) : (
        <>
          <p className="app-note">Elígela para llevar la cuenta de lo que falta por pagar. Sin cotización, es un pago suelto.</p>
          <IonButton type="button" fill="outline" disabled={saving} onClick={() => vm.setPicker('quotation')}>
            <IonIcon slot="start" icon={documentTextOutline} aria-hidden="true" />Elegir cotización
          </IonButton>
        </>
      )}

      <h2>Cliente</h2>
      {!linked && (
        <IonButton type="button" fill="outline" disabled={saving} onClick={() => vm.setPicker('customer')}>
          <IonIcon slot="start" icon={peopleOutline} aria-hidden="true" />Elegir cliente guardado
        </IonButton>
      )}
      {!linked && draft.eventCustomerId !== null && (
        <p className="rec-linked">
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
      <IonTextarea
        label="Dirección" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={250} disabled={saving}
        value={draft.customerAddress} onIonInput={e => change({ customerAddress: e.detail.value ?? '' })}
      />
      {!linked && (
        <div className="rec-pair">
          <IonInput
            label="Fecha del evento" labelPlacement="stacked" fill="outline" type="date" disabled={saving}
            value={draft.eventDate} onIonInput={e => change({ eventDate: e.detail.value ?? '' })}
          />
          <IonInput
            label="Tipo de evento" labelPlacement="stacked" fill="outline" maxlength={60} disabled={saving}
            value={draft.eventType} onIonInput={e => change({ eventType: e.detail.value ?? '' })}
          />
        </div>
      )}
    </>
  );
}
