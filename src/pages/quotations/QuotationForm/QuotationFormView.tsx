import { IonButton, IonIcon, IonInput, IonTextarea, IonToast } from '@ionic/react';
import { addOutline, documentTextOutline, lockClosedOutline, pricetagsOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { BusyLabel } from '../../../components/ui/BusyLabel';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { PickerModal } from '../../../components/ui/PickerModal';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { DocumentPreview } from '../../../documents/DocumentPreview';
import { AmountsSection } from './components/AmountsSection';
import { CustomerSection } from './components/CustomerSection';
import { QuotationItemFields } from './components/QuotationItemFields';
import { MAX_ITEMS, useQuotationForm } from './QuotationFormLogic';

export function QuotationFormView() {
  const vm = useQuotationForm();
  const { draft, change, state, saving } = vm;
  const full = draft.items.length >= MAX_ITEMS;
  return (
    <AppPage title={vm.title} backTo={vm.id === undefined ? '/quotations' : `/quotations/${vm.id}`}>
      <div className="app-page app-columns">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && state.data === 'missing' && <EmptyState icon={documentTextOutline} title="Esta cotización no existe" />}
        {state.kind === 'ready' && state.data === 'locked' && (
          <EmptyState icon={lockClosedOutline} title="Esta cotización ya no se edita" text="Ya se envió. Ábrela y crea una versión nueva para cambiarla." />
        )}
        {state.kind === 'ready' && state.data === 'editable' && (
          <>
            <form className="app-form" noValidate onSubmit={e => { e.preventDefault(); vm.submit(); }}>
              <CustomerSection vm={vm} />

              <h2>Evento</h2>
              <div className="quo-pair">
                <IonInput
                  label="Fecha del evento" labelPlacement="stacked" fill="outline" type="date" disabled={saving}
                  value={draft.eventDate} onIonInput={e => change({ eventDate: e.detail.value ?? '' })}
                />
                <IonInput
                  label="Tipo de evento" labelPlacement="stacked" fill="outline" maxlength={60} placeholder="Boda, XV años…" disabled={saving}
                  value={draft.eventType} onIonInput={e => change({ eventType: e.detail.value ?? '' })}
                />
              </div>
              <IonInput
                label="Lugar" labelPlacement="stacked" fill="outline" maxlength={250} disabled={saving}
                value={draft.eventLocation} onIonInput={e => change({ eventLocation: e.detail.value ?? '' })}
              />

              <h2>Conceptos</h2>
              {draft.items.map((item, i) => (
                <QuotationItemFields
                  key={item.key} item={item} position={i + 1} disabled={saving}
                  onChange={fields => vm.setItem(item.key, fields)} onRemove={() => vm.removeItem(item.key)}
                />
              ))}
              <div className="quo-buttons">
                <IonButton fill="outline" type="button" disabled={saving || full} onClick={() => vm.setPicker('catalog')}>
                  <IonIcon slot="start" icon={pricetagsOutline} aria-hidden="true" />Agregar del catálogo
                </IonButton>
                <IonButton fill="outline" type="button" disabled={saving || full} onClick={vm.addItem}>
                  <IonIcon slot="start" icon={addOutline} aria-hidden="true" />Agregar en blanco
                </IonButton>
              </div>

              <AmountsSection vm={vm} />

              <h2>Condiciones</h2>
              <IonTextarea
                label="Términos (uno por renglón)" labelPlacement="stacked" fill="outline" autoGrow rows={4} maxlength={4000} disabled={saving}
                helperText="{anticipo} se imprime como el porcentaje de anticipo." value={draft.termsText}
                onIonInput={e => change({ termsText: e.detail.value ?? '' })}
              />
              <IonInput
                label="Vigente hasta (opcional)" labelPlacement="stacked" fill="outline" type="date" disabled={saving}
                value={draft.validUntil} onIonInput={e => change({ validUntil: e.detail.value ?? '' })}
              />
              <IonTextarea
                label="Notas internas" labelPlacement="stacked" fill="outline" autoGrow rows={2} maxlength={1000} disabled={saving}
                helperText="No se imprimen ni se comparten." value={draft.notes} onIonInput={e => change({ notes: e.detail.value ?? '' })}
              />
              <IonButton type="submit" expand="block" size="large" disabled={saving}>
                <BusyLabel busy={saving} busyText="Guardando…">Guardar borrador</BusyLabel>
              </IonButton>
            </form>

            <section aria-labelledby="quo-preview">
              <h2 id="quo-preview">Vista previa</h2>
              {vm.pages
                ? <DocumentPreview pages={vm.pages} label="Vista previa de la cotización" />
                : vm.pdfFailed
                  ? <p>No se pudo cargar la vista previa. Puedes guardar el borrador de todos modos.</p>
                  : <PageLoader text="Preparando vista previa…" />}
            </section>
          </>
        )}
      </div>
      <PickerModal
        isOpen={vm.picker === 'customer'} title="Clientes" placeholder="Buscar por nombre o teléfono"
        search={vm.searchCustomers} onPick={vm.pickCustomer} onClose={() => vm.setPicker(null)}
      />
      <PickerModal
        isOpen={vm.picker === 'catalog'} title="Productos y servicios" placeholder="Buscar por nombre o categoría"
        search={vm.searchCatalog} onPick={vm.pickCatalogItem} onClose={() => vm.setPicker(null)}
      />
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
