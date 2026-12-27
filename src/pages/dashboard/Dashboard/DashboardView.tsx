import {
  IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonMenuButton, IonPage, IonRefresher, IonRefresherContent,
  IonTitle, IonToast, IonToolbar,
} from '@ionic/react';
import { cloudOfflineOutline, constructOutline, documentTextOutline, logOutOutline, personAddOutline, receiptOutline } from 'ionicons/icons';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageLoader } from '../../../components/ui/PageLoader';
import { IS_DEMO, MODULES_CONNECTED } from '../../../utils/appEnv';
import { ROLE_LABELS } from '../../../utils/session';
import { MetricsGrid } from './components/MetricsGrid';
import { RecentQuotations } from './components/RecentQuotations';
import { UpcomingEvents } from './components/UpcomingEvents';
import { useDashboard } from './DashboardLogic';

export function DashboardView() {
  const vm = useDashboard();
  const { state } = vm;
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="dash-toolbar">
          <IonButtons slot="start"><IonMenuButton aria-label="Menú" /></IonButtons>
          <IonTitle>Memories Gallery</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={vm.signOut} aria-label="Cerrar sesión">
              <IonIcon slot="icon-only" icon={logOutOutline} aria-hidden="true" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={e => { void vm.load().finally(() => e.detail.complete()); }}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="dash">
          <h1>Inicio</h1>
          {vm.user && <p className="dash-user">{vm.user.username} · {ROLE_LABELS[vm.user.role]}</p>}
          {IS_DEMO && <p className="dash-demo">Demostración: estos datos son ficticios.</p>}
          {MODULES_CONNECTED && (
            <div className="dash-quick">
              <IonButton routerLink="/quotations/new"><IonIcon slot="start" icon={documentTextOutline} aria-hidden="true" />Nueva cotización</IonButton>
              <IonButton fill="outline" routerLink="/receipts/new"><IonIcon slot="start" icon={receiptOutline} aria-hidden="true" />Registrar pago</IonButton>
              <IonButton fill="outline" routerLink="/customers/new"><IonIcon slot="start" icon={personAddOutline} aria-hidden="true" />Nuevo cliente</IonButton>
            </div>
          )}

          {state.kind === 'loading' && <PageLoader text="Cargando cotizaciones…" />}
          {state.kind === 'unavailable' && (
            <EmptyState
              icon={constructOutline} title="Las cotizaciones aún no están conectadas"
              text="Cuando el módulo esté listo, aquí verás tus cotizaciones y próximos eventos."
            />
          )}
          {state.kind === 'error' && (
            <EmptyState
              icon={cloudOfflineOutline} title="No se pudieron cargar las cotizaciones"
              text="Revisa tu conexión e intenta de nuevo."
              action={<IonButton onClick={() => { void vm.load(); }}>Reintentar</IonButton>}
            />
          )}
          {state.kind === 'ready' && state.metrics.count === 0 && (
            <EmptyState icon={documentTextOutline} title="Todavía no hay cotizaciones" />
          )}
          {state.kind === 'ready' && state.metrics.count > 0 && (
            <>
              <MetricsGrid metrics={state.metrics} />
              <div className="dash-columns">
                <RecentQuotations rows={state.metrics.recent} />
                <UpcomingEvents events={state.metrics.upcoming} />
              </div>
            </>
          )}
        </div>
        <IonToast {...vm.toastProps} />
      </IonContent>
    </IonPage>
  );
}
