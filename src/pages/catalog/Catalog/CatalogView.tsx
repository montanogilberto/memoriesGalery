import { IonBadge, IonButton, IonIcon, IonItem, IonLabel, IonList, IonToast } from '@ionic/react';
import { addOutline, pricetagsOutline } from 'ionicons/icons';
import { AppPage } from '../../../components/ui/AppPage';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ListTools } from '../../../components/ui/ListTools';
import { RemoteStatus } from '../../../components/ui/RemoteStatus';
import { fmtMXN } from '../../../utils/format';
import { useCatalog } from './CatalogLogic';

export function CatalogView() {
  const vm = useCatalog();
  const { state } = vm;
  const rows = state.kind === 'ready' ? state.data.rows : [];
  const groups = [...new Set(rows.map(r => r.category))];
  return (
    <AppPage title="Productos y servicios" busy={vm.busy && state.kind === 'ready'} onRefresh={vm.load}>
      <div className="app-page app-list">
        <RemoteStatus state={state} onRetry={() => { void vm.load(); }} />
        {state.kind === 'ready' && (
          <>
            {vm.canManage && (
              <IonButton routerLink="/products/new"><IonIcon slot="start" icon={addOutline} aria-hidden="true" />Nuevo producto o servicio</IonButton>
            )}
            <ListTools placeholder="Buscar por nombre o categoría" filter={vm.filter} onChange={vm.setFilter} />
            {rows.length === 0 && (
              <EmptyState icon={pricetagsOutline} title={vm.filter.search ? 'Sin resultados' : 'Todavía no hay productos'} />
            )}
            {groups.map(group => (
              <section key={group} className="app-section">
                <h2>{group || 'Sin categoría'}</h2>
                <IonList lines="none">
                  {rows.filter(r => r.category === group).map(item => (
                    <IonItem
                      key={item.eventCatalogItemId} detail={vm.canManage}
                      routerLink={vm.canManage ? `/products/${item.eventCatalogItemId}/edit` : undefined}
                    >
                      <IonLabel className="ion-text-wrap">
                        <h3>{item.name}</h3>
                        {item.description && <p>{item.description}</p>}
                      </IonLabel>
                      <div slot="end" className="app-amount">
                        {item.defaultPrice === null
                          ? <span>Sin precio fijo</span>
                          : <strong>{fmtMXN(item.defaultPrice)}</strong>}
                        {item.unit && <small>por {item.unit}</small>}
                        {!item.isActive && <IonBadge color="medium">Inactivo</IonBadge>}
                      </div>
                    </IonItem>
                  ))}
                </IonList>
              </section>
            ))}
            {state.data.totalCount > rows.length && (
              <p className="app-note">Se muestran {rows.length} de {state.data.totalCount}. Usa la búsqueda para encontrar los demás.</p>
            )}
          </>
        )}
      </div>
      <IonToast {...vm.toastProps} />
    </AppPage>
  );
}
