import { IonButton, IonInput, IonTextarea, IonToast } from '@ionic/react';
import { personOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { BusyLabel } from '../../../components/ui/BusyLabel';
import { EmptyState } from '../../../components/ui/EmptyState';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { useCustomerForm } from './CustomerFormLogic';

export function CustomerFormView() {
  const vm = useCustomerForm();
  const { draft, state, saving } = vm;
  return (
    <AppPage title={vm.id === undefined ? 'Nuevo cliente' : 'Editar cliente'} backTo={vm.id === undefined ? '/customers' : `/customers/${vm.id}`}>
      <div className="app-page app-detail">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && !state.data.exists && <EmptyState icon={personOutline} title="Este cliente no existe" />}
        {state.kind === 'ready' && state.data.exists && (
          <form className="app-form" noValidate onSubmit={e => { e.preventDefault(); vm.submit(); }}>
            <IonInput
              label="Nombre (obligatorio)" labelPlacement="stacked" fill="outline" maxlength={120} disabled={saving}
              value={draft.name} onIonInput={e => vm.setField('name', e.detail.value ?? '')}
            />
            <IonInput
              label="Teléfono" labelPlacement="stacked" fill="outline" type="tel" maxlength={20} disabled={saving}
              value={draft.phone} onIonInput={e => vm.setField('phone', e.detail.value ?? '')}
            />
            <IonInput
              label="WhatsApp (si es otro número)" labelPlacement="stacked" fill="outline" type="tel" maxlength={20} disabled={saving}
              value={draft.whatsapp} onIonInput={e => vm.setField('whatsapp', e.detail.value ?? '')}
            />
            <IonInput
              label="Correo" labelPlacement="stacked" fill="outline" type="email" maxlength={120} disabled={saving}
              value={draft.email} onIonInput={e => vm.setField('email', e.detail.value ?? '')}
            />
            <IonTextarea
              label="Dirección" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={250} disabled={saving}
              value={draft.address} onIonInput={e => vm.setField('address', e.detail.value ?? '')}
            />
            <IonTextarea
              label="Notas internas" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={1000} disabled={saving}
              helperText="Solo las ve el personal." value={draft.notes} onIonInput={e => vm.setField('notes', e.detail.value ?? '')}
            />
            {vm.id !== undefined && <p className="app-note">Los documentos ya emitidos conservan los datos anteriores.</p>}
            <IonButton type="submit" expand="block" size="large" disabled={saving}>
              <BusyLabel busy={saving} busyText="Guardando…">Guardar cliente</BusyLabel>
            </IonButton>
          </form>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
