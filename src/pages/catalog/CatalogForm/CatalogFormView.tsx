import { IonButton, IonChip, IonInput, IonTextarea, IonToast } from '@ionic/react';
import { lockClosedOutline, pricetagsOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { BusyLabel } from '../../../components/ui/BusyLabel';
import { EmptyState } from '../../../components/ui/EmptyState';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { useCatalogForm } from './CatalogFormLogic';

export function CatalogFormView() {
  const vm = useCatalogForm();
  const { draft, state, saving } = vm;
  const ready = state.kind === 'ready' ? state.data : null;
  return (
    <AppPage title={vm.id === undefined ? 'Nuevo producto o servicio' : 'Editar producto o servicio'} backTo="/products">
      <div className="app-page app-detail">
        {vm.canManage && <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />}
        {!vm.canManage && (
          <EmptyState icon={lockClosedOutline} title="Sin permiso" text="Solo un administrador o gerente puede cambiar el catálogo." />
        )}
        {vm.canManage && ready && !ready.exists && <EmptyState icon={pricetagsOutline} title="Este producto no existe" />}
        {vm.canManage && ready?.exists && (
          <form className="app-form" noValidate onSubmit={e => { e.preventDefault(); vm.submit(); }}>
            <IonInput
              label="Nombre (obligatorio)" labelPlacement="stacked" fill="outline" maxlength={120} disabled={saving}
              value={draft.name} onIonInput={e => vm.setField('name', e.detail.value ?? '')}
            />
            <IonTextarea
              label="Descripción" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={1000} disabled={saving}
              value={draft.description} onIonInput={e => vm.setField('description', e.detail.value ?? '')}
            />
            <IonInput
              label="Categoría" labelPlacement="stacked" fill="outline" maxlength={60} disabled={saving}
              value={draft.category} onIonInput={e => vm.setField('category', e.detail.value ?? '')}
            />
            {ready.categories.length > 0 && (
              <div className="app-chips" role="group" aria-label="Categorías usadas">
                {ready.categories.map(c => (
                  <IonChip key={c} outline={draft.category !== c} color="primary" disabled={saving} onClick={() => vm.setField('category', c)}>{c}</IonChip>
                ))}
              </div>
            )}
            <IonInput
              label="Precio (MXN)" labelPlacement="stacked" fill="outline" inputmode="decimal" maxlength={14} disabled={saving}
              helperText="Déjalo vacío si cambia en cada evento." value={draft.defaultPrice}
              onIonInput={e => vm.setField('defaultPrice', e.detail.value ?? '')}
            />
            <IonInput
              label="Unidad" labelPlacement="stacked" fill="outline" maxlength={30} placeholder="pieza, juego, servicio…" disabled={saving}
              value={draft.unit} onIonInput={e => vm.setField('unit', e.detail.value ?? '')}
            />
            <IonButton type="submit" expand="block" size="large" disabled={saving}>
              <BusyLabel busy={saving && vm.action === 'save'} busyText="Guardando…">Guardar</BusyLabel>
            </IonButton>
            {vm.original && (
              <IonButton type="button" fill="clear" color="medium" disabled={saving} onClick={vm.toggleActive}>
                <BusyLabel busy={saving && vm.action === 'active'} busyText="Guardando…">{vm.original.isActive ? 'Desactivar' : 'Activar'}</BusyLabel>
              </IonButton>
            )}
          </form>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
