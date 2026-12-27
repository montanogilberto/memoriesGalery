import { IonButton } from '@ionic/react';
import { cloudOfflineOutline, constructOutline } from 'ionicons/icons';
import type { RemoteState } from '../../hooks/useRemote';
import { EmptyState } from './EmptyState';
import { PageLoader } from './PageLoader';

/** Lo que se muestra mientras no hay datos: cargando, sin conectar o error. */
export function RemoteStatus({ state, onRetry }: { state: RemoteState<unknown>; onRetry: () => void }) {
  if (state.kind === 'loading') return <PageLoader text="Cargando…" />;
  if (state.kind === 'unavailable') {
    return (
      <EmptyState
        icon={constructOutline} title="Este módulo aún no está conectado"
        text="Cuando esté listo en el servidor, aquí podrás consultarlo y capturar datos."
      />
    );
  }
  if (state.kind === 'error') {
    return (
      <EmptyState
        icon={cloudOfflineOutline} title="No se pudo cargar" text="Revisa tu conexión e intenta de nuevo."
        action={<IonButton onClick={onRetry}>Reintentar</IonButton>}
      />
    );
  }
  return null;
}
