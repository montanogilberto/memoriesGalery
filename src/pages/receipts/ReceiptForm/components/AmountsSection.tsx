import { IonInput } from '@ionic/react';
import { fmtMXN } from '../../../../utils/format';
import type { ReceiptFormVM } from '../ReceiptFormLogic';

/** Descuento, cargos y totales; con cotización, también cómo queda su cuenta. */
export function AmountsSection({ vm }: { vm: ReceiptFormVM }) {
  const { draft, change, saving, amounts, balance } = vm;
  return (
    <>
      <div className="rec-pair">
        <IonInput
          label="Cargo adicional" labelPlacement="stacked" fill="outline" maxlength={80} placeholder="Traslado" disabled={saving}
          value={draft.additionalChargesLabel} onIonInput={e => change({ additionalChargesLabel: e.detail.value ?? '' })}
        />
        <IonInput
          label="Cargo (MXN)" labelPlacement="stacked" fill="outline" inputmode="decimal" placeholder="0.00" maxlength={14} disabled={saving}
          value={draft.additionalCharges} onIonInput={e => change({ additionalCharges: e.detail.value ?? '' })}
        />
      </div>
      <IonInput
        label="Descuento (MXN)" labelPlacement="stacked" fill="outline" inputmode="decimal" placeholder="0.00" maxlength={14} disabled={saving}
        value={draft.discountAmount} onIonInput={e => change({ discountAmount: e.detail.value ?? '' })}
      />
      <dl className="rec-summary">
        <div className="rec-grand"><dt>Recibido</dt><dd>{fmtMXN(amounts.total)}</dd></div>
        {balance && (
          <>
            <div><dt>Total de la cotización</dt><dd>{fmtMXN(balance.quotationTotal)}</dd></div>
            <div><dt>Pagos anteriores</dt><dd>{fmtMXN(balance.previousPaid)}</dd></div>
            <div><dt>Quedaría por pagar</dt><dd>{fmtMXN(balance.remainingBalance)}</dd></div>
          </>
        )}
      </dl>
      {balance && balance.remainingBalance < 0 && (
        <p className="app-note" role="alert">Este pago supera lo que falta por pagar. Podrás guardarlo, pero no confirmarlo.</p>
      )}
    </>
  );
}
