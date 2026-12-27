import { IonButton, IonIcon, IonInput, IonTextarea } from '@ionic/react';
import { trashOutline } from 'ionicons/icons';
import { fmtMXN, parseMoney } from '../../../../utils/format';
import { lineTotal } from '../../../../utils/quotationMath';
import { parseQuantity, type DraftItem } from '../quotationDraft';

interface Props { item: DraftItem; position: number; disabled: boolean; onChange: (change: Partial<DraftItem>) => void; onRemove: () => void }

export function QuotationItemFields({ item, position, disabled, onChange, onRemove }: Props) {
  const quantity = parseQuantity(item.quantity);
  const unitPrice = parseMoney(item.unitPrice);
  return (
    <div className="app-item" role="group" aria-label={`Concepto ${position}`}>
      <div className="rec-item-head">
        <strong>{quantity !== null && unitPrice !== null ? fmtMXN(lineTotal({ quantity, unitPrice })) : 'Falta el precio'}</strong>
        <IonButton fill="clear" color="danger" type="button" disabled={disabled} onClick={onRemove} aria-label={`Quitar concepto ${position}`}>
          <IonIcon slot="icon-only" icon={trashOutline} aria-hidden="true" />
        </IonButton>
      </div>
      <IonInput
        label={`Concepto ${position}`} labelPlacement="stacked" fill="outline" maxlength={120} disabled={disabled}
        value={item.concept} onIonInput={e => onChange({ concept: e.detail.value ?? '' })}
      />
      <IonTextarea
        label="Descripción" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={1000} disabled={disabled}
        value={item.description} onIonInput={e => onChange({ description: e.detail.value ?? '' })}
      />
      <div className="rec-pair">
        <IonInput
          label="Cantidad" labelPlacement="stacked" fill="outline" inputmode="decimal" maxlength={8} disabled={disabled}
          value={item.quantity} onIonInput={e => onChange({ quantity: e.detail.value ?? '' })}
        />
        <IonInput
          label="Precio unitario" labelPlacement="stacked" fill="outline" inputmode="decimal" placeholder="0.00" maxlength={14} disabled={disabled}
          value={item.unitPrice} onIonInput={e => onChange({ unitPrice: e.detail.value ?? '' })}
        />
      </div>
    </div>
  );
}
