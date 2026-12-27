import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonMenuButton, IonPage, IonProgressBar, IonRefresher,
  IonRefresherContent, IonTitle, IonToolbar,
} from '@ionic/react';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  /** Página a la que regresa; sin ella es una sección del menú. */
  backTo?: string;
  busy?: boolean;
  onRefresh?: () => Promise<void>;
  children: ReactNode;
}

export function AppPage({ title, backTo, busy, onRefresh, children }: Props) {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="app-toolbar">
          <IonButtons slot="start">
            {backTo ? <IonBackButton defaultHref={backTo} text="" aria-label="Volver" /> : <IonMenuButton aria-label="Menú" />}
          </IonButtons>
          <IonTitle>{title}</IonTitle>
          {busy && <IonProgressBar type="indeterminate" aria-label="Actualizando" />}
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {onRefresh && (
          <IonRefresher slot="fixed" onIonRefresh={e => { void onRefresh().finally(() => e.detail.complete()); }}>
            <IonRefresherContent />
          </IonRefresher>
        )}
        {children}
      </IonContent>
    </IonPage>
  );
}
