import { IonButton, IonTextarea } from '@ionic/react';
import { BusyLabel } from '../../../../components/ui/BusyLabel';
import type { QuotationDetailVM } from '../QuotationDetailLogic';
import { ACTION_COPY } from '../statusCopy';

/** Botones de cambio de estado y, al tocar uno, su explicación para confirmarlo. */
export function StatusChange({ vm }: { vm: QuotationDetailVM }) {
  if (vm.actions.length === 0) return null;
  if (!vm.asking) {
    return (
      <div className="app-actions" role="group" aria-label="Cambiar estado">
        {vm.actions.map((action, i) => (
          <IonButton
            key={action} fill={i === 0 ? 'solid' : 'clear'} color={ACTION_COPY[action].danger ? 'danger' : 'primary'}
            disabled={vm.running !== null} onClick={() => vm.ask(action)}
          >
            {ACTION_COPY[action].label}
          </IonButton>
        ))}
      </div>
    );
  }
  const copy = ACTION_COPY[vm.asking];
  const running = vm.running !== null;
  return (
    <div className="app-item quo-confirm" role="group" aria-label={copy.label}>
      <strong>{copy.label}</strong>
      <p>{copy.explain}</p>
      {copy.reason && (
        <IonTextarea
          label={vm.asking === 'cancel' && vm.quotation?.status === 'reserved' ? 'Motivo (obligatorio)' : 'Motivo (opcional)'}
          labelPlacement="stacked" fill="outline" autoGrow rows={1} maxlength={300} disabled={running}
          value={vm.reason} onIonInput={e => vm.setReason(e.detail.value ?? '')}
        />
      )}
      <div className="quo-buttons">
        <IonButton color={copy.danger ? 'danger' : 'primary'} disabled={running} onClick={() => { void vm.confirm(); }}>
          <BusyLabel busy={running} busyText="Guardando…">Confirmar</BusyLabel>
        </IonButton>
        <IonButton fill="clear" color="medium" disabled={running} onClick={() => vm.ask(null)}>Volver</IonButton>
      </div>
    </div>
  );
}
