import { IonBadge, IonButton, IonIcon, IonItem, IonLabel, IonList, IonToast } from '@ionic/react';
import { addOutline, peopleOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ListTools } from '../../../components/ui/ListTools';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { useCustomers } from './CustomersLogic';

export function CustomersView() {
  const vm = useCustomers();
  const { state } = vm;
  return (
    <AppPage title="Clientes" busy={vm.busy && state.kind === 'ready'} onRefresh={vm.load}>
      <div className="app-page app-list">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && (
          <>
            <IonButton routerLink="/customers/new"><IonIcon slot="start" icon={addOutline} aria-hidden="true" />Nuevo cliente</IonButton>
            <ListTools placeholder="Buscar por nombre, teléfono o correo" filter={vm.filter} onChange={vm.setFilter} />
            {state.data.rows.length === 0 && (
              <EmptyState icon={peopleOutline} title={vm.filter.search ? 'Sin resultados' : 'Todavía no hay clientes'} />
            )}
            <IonList lines="none">
              {state.data.rows.map(c => (
                <IonItem key={c.eventCustomerId} routerLink={`/customers/${c.eventCustomerId}`} detail>
                  <IonLabel className="ion-text-wrap">
                    <h3>{c.name}</h3>
                    <p>{c.phone || c.whatsapp || 'Sin teléfono'}</p>
                  </IonLabel>
                  {!c.isActive && <IonBadge slot="end" color="medium">Inactivo</IonBadge>}
                </IonItem>
              ))}
            </IonList>
            {state.data.totalCount > state.data.rows.length && (
              <p className="app-note">Se muestran {state.data.rows.length} de {state.data.totalCount}. Usa la búsqueda para encontrar los demás.</p>
            )}
          </>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
