import { IonInput, IonSelect, IonSelectOption, IonToggle } from '@ionic/react';
import { fmtMXN } from '../../../../utils/format';
import type { QuotationFormVM } from '../QuotationFormLogic';
import type { QuotationDraft } from '../quotationDraft';

export function AmountsSection({ vm }: { vm: QuotationFormVM }) {
  const { draft, change, saving, amounts } = vm;
  const rows: [string, string][] = [
    ['Subtotal', fmtMXN(amounts.subtotal)],
    ...(amounts.discountAmount > 0 ? [['Descuento', `-${fmtMXN(amounts.discountAmount)}`] as [string, string]] : []),
    ...(vm.additionalCharges > 0 ? [[draft.additionalChargesLabel.trim() || 'Cargo adicional', fmtMXN(vm.additionalCharges)] as [string, string]] : []),
  ];
  return (
    <>
      <h2>Importes</h2>
      <div className="quo-pair">
        <IonSelect
          label="Descuento" labelPlacement="stacked" fill="outline" interface="popover" disabled={saving} value={draft.discountType}
          onIonChange={e => change({ discountType: e.detail.value as QuotationDraft['discountType'], discountValue: '' })}
        >
          <IonSelectOption value="none">Sin descuento</IonSelectOption>
          <IonSelectOption value="percent">Porcentaje</IonSelectOption>
          <IonSelectOption value="amount">Pesos</IonSelectOption>
        </IonSelect>
        <IonInput
          label={draft.discountType === 'percent' ? 'Descuento (%)' : 'Descuento (MXN)'} labelPlacement="stacked" fill="outline" inputmode="decimal"
          maxlength={14} disabled={saving || draft.discountType === 'none'} value={draft.discountValue}
          onIonInput={e => change({ discountValue: e.detail.value ?? '' })}
        />
      </div>
      <div className="quo-pair">
        <IonInput
          label="Cargo adicional" labelPlacement="stacked" fill="outline" maxlength={80} placeholder="Traslado" disabled={saving}
          value={draft.additionalChargesLabel} onIonInput={e => change({ additionalChargesLabel: e.detail.value ?? '' })}
        />
        <IonInput
          label="Importe (MXN)" labelPlacement="stacked" fill="outline" inputmode="decimal" placeholder="0.00" maxlength={14} disabled={saving}
          value={draft.additionalCharges} onIonInput={e => change({ additionalCharges: e.detail.value ?? '' })}
        />
      </div>
      <IonInput
        label="Anticipo (%)" labelPlacement="stacked" fill="outline" inputmode="decimal" maxlength={6} disabled={saving}
        value={draft.depositPercent} onIonInput={e => change({ depositPercent: e.detail.value ?? '' })}
      />
      <IonToggle checked={draft.showItemPrices} disabled={saving} onIonChange={e => change({ showItemPrices: e.detail.checked })}>
        Mostrar el precio de cada concepto
      </IonToggle>
      <dl className="quo-summary">
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        <div className="quo-grand"><dt>Total</dt><dd>{fmtMXN(amounts.total)}</dd></div>
        <div><dt>Anticipo</dt><dd>{fmtMXN(amounts.depositAmount)}</dd></div>
        <div><dt>Saldo restante</dt><dd>{fmtMXN(amounts.remainingBalance)}</dd></div>
      </dl>
    </>
  );
}
