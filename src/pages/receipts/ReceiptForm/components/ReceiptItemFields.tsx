import { IonButton, IonIcon, IonInput, IonTextarea } from '@ionic/react';
import { trashOutline } from 'ionicons/icons';
import type { DraftItem } from '../receiptDraft';

interface Props {
  item: DraftItem;
  position: number;
  disabled: boolean;
  onChange: (change: Partial<DraftItem>) => void;
  /** Sin esta función no se puede quitar: un recibo lleva al menos un concepto. */
  onRemove?: () => void;
}

export function ReceiptItemFields({ item, position, disabled, onChange, onRemove }: Props) {
  return (
    <div className="app-item" role="group" aria-label={`Concepto ${position}`}>
      <IonTextarea
        label={`Concepto ${position}`} labelPlacement="stacked" fill="outline" autoGrow rows={1} maxlength={300}
        disabled={disabled} value={item.description} onIonInput={e => onChange({ description: e.detail.value ?? '' })}
      />
      <div className="app-item-row">
        <IonInput
          label="Importe (MXN)" labelPlacement="stacked" fill="outline" inputmode="decimal" placeholder="0.00" maxlength={14}
          disabled={disabled} value={item.amount} onIonInput={e => onChange({ amount: e.detail.value ?? '' })}
        />
        {onRemove && (
          <IonButton fill="clear" color="danger" type="button" disabled={disabled} onClick={onRemove} aria-label={`Quitar concepto ${position}`}>
            <IonIcon slot="icon-only" icon={trashOutline} aria-hidden="true" />
          </IonButton>
        )}
      </div>
    </div>
  );
}
