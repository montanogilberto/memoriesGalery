import { IonInput, IonSelect, IonSelectOption } from '@ionic/react';
import type { PaymentMethod } from '../../../../api/receiptsApi';
import { todayISO } from '../../../../utils/format';
import { PAYMENT_METHODS } from '../../../../utils/paymentMethod';
import type { ReceiptFormVM } from '../ReceiptFormLogic';

/** Cuándo y cómo se recibió el dinero. */
export function PaymentSection({ vm }: { vm: ReceiptFormVM }) {
  const { draft, change, saving } = vm;
  const transfer = draft.paymentMethod === 'transfer';
  return (
    <>
      <h2>Pago</h2>
      <IonInput
        label="Fecha en que lo recibiste" labelPlacement="stacked" fill="outline" type="date" max={todayISO()} disabled={saving}
        value={draft.paymentDate} onIonInput={e => change({ paymentDate: e.detail.value ?? '' })}
      />
      <IonSelect
        label="Forma de pago (obligatoria)" labelPlacement="stacked" fill="outline" interface="popover" placeholder="Elegir" disabled={saving}
        value={draft.paymentMethod} onIonChange={e => change({ paymentMethod: e.detail.value as PaymentMethod })}
      >
        {Object.entries(PAYMENT_METHODS).map(([value, label]) => <IonSelectOption key={value} value={value}>{label}</IonSelectOption>)}
      </IonSelect>
      {draft.paymentMethod && draft.paymentMethod !== 'cash' && (
        <IonInput
          label={transfer ? 'Clave de rastreo' : 'Autorización o referencia'} labelPlacement="stacked" fill="outline" maxlength={60} disabled={saving}
          helperText={transfer ? 'Completa. No escribas la CLABE. No se imprime.' : 'Nunca el número de tarjeta. No se imprime.'}
          value={draft.paymentReference} onIonInput={e => change({ paymentReference: e.detail.value ?? '' })}
        />
      )}
    </>
  );
}
