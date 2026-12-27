import { useIonViewWillEnter } from '@ionic/react';
import { useCallback, useEffect, useState } from 'react';
import { ModuleUnavailableError } from '../../../api/errors';
import { listQuotations } from '../../../api/quotationsApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../hooks/useToast';
import { todayISO } from '../../../utils/format';
import { onDataChanged } from '../../../utils/refreshBus';
import { dashboardMetrics, type DashboardMetrics } from './dashboardMetrics';

type State =
  | { kind: 'loading' }
  | { kind: 'unavailable' }
  | { kind: 'error' }
  | { kind: 'ready'; metrics: DashboardMetrics };

export function useDashboard() {
  const { user, signOut } = useAuth();
  const { showToast, toastProps } = useToast();
  const [state, setState] = useState<State>({ kind: 'loading' });

  /** Al recargar, los datos ya visibles se quedan hasta que llegan los nuevos. */
  const load = useCallback(async () => {
    setState(prev => (prev.kind === 'ready' ? prev : { kind: 'loading' }));
    try {
      setState({ kind: 'ready', metrics: dashboardMetrics((await listQuotations()).rows, todayISO()) });
    } catch (err) {
      if (err instanceof ModuleUnavailableError) {
        setState({ kind: 'unavailable' });
        return;
      }
      console.error('[dashboard] load failed');
      setState(prev => (prev.kind === 'ready' ? prev : { kind: 'error' }));
      showToast('No se pudieron actualizar las cotizaciones.', 'danger');
    }
  }, [showToast]);

  useIonViewWillEnter(() => { void load(); }, [load]);
  useEffect(() => onDataChanged(() => { void load(); }), [load]);

  return { user, signOut, state, load, toastProps };
}

export type DashboardVM = ReturnType<typeof useDashboard>;
