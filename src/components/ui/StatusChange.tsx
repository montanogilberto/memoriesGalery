import { IonButton, IonTextarea } from '@ionic/react';
import { BusyLabel } from './BusyLabel';

/** Texto de un cambio de estado: botón, explicación antes de confirmar y aviso al terminar. */
export interface ActionCopy { label: string; explain: string; done: string; danger?: boolean; reason?: boolean }

interface Props<A extends string> {
  actions: A[];
  copy: Record<A, ActionCopy>;
  /** La acción que espera confirmación. */
  asking: A | null;
  onAsk: (action: A | null) => void;
  onConfirm: () => void;
  reason: string;
  onReason: (reason: string) => void;
  reasonRequired?: boolean;
  /** Hay otra operación en curso en la página. */
  disabled: boolean;
  /** Aviso extra antes de confirmar. */
  warning?: string;
}

/** Botones de cambio de estado y, al tocar uno, su explicación para confirmarlo. */
export function StatusChange<A extends string>({ actions, copy, asking, onAsk, onConfirm, reason, onReason, reasonRequired, disabled, warning }: Props<A>) {
  if (actions.length === 0) return null;
  if (!asking) {
    return (
      <div className="app-actions" role="group" aria-label="Cambiar estado">
        {actions.map((action, i) => (
          <IonButton
            key={action} fill={i === 0 && !copy[action].danger ? 'solid' : 'clear'} color={copy[action].danger ? 'danger' : 'primary'}
            disabled={disabled} onClick={() => onAsk(action)}
          >
            {copy[action].label}
          </IonButton>
        ))}
      </div>
    );
  }
  const { label, explain, danger, reason: asksReason } = copy[asking];
  return (
    <div className="app-item rec-confirm" role="group" aria-label={label}>
      <strong>{label}</strong>
      <p>{explain}</p>
      {warning && <p role="alert"><strong>{warning}</strong></p>}
      {asksReason && (
        <IonTextarea
          label={reasonRequired ? 'Motivo (obligatorio)' : 'Motivo (opcional)'} labelPlacement="stacked" fill="outline" autoGrow rows={1}
          maxlength={300} disabled={disabled} value={reason} onIonInput={e => onReason(e.detail.value ?? '')}
        />
      )}
      <div className="rec-buttons">
        <IonButton color={danger ? 'danger' : 'primary'} disabled={disabled} onClick={onConfirm}>
          <BusyLabel busy={disabled} busyText="Guardando…">Confirmar</BusyLabel>
        </IonButton>
        <IonButton fill="clear" color="medium" disabled={disabled} onClick={() => onAsk(null)}>Volver</IonButton>
      </div>
    </div>
  );
}
