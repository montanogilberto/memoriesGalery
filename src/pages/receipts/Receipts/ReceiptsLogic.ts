import { useIonViewWillEnter } from '@ionic/react';
import { useCallback, useEffect, useState } from 'react';
import { ModuleUnavailableError } from '../../../api/errors';
import { listReceipts, type ReceiptSummary } from '../../../api/receiptsApi';
import { useToast } from '../../../hooks/useToast';
import { onDataChanged } from '../../../utils/refreshBus';

type State = { kind: 'loading' | 'unavailable' | 'error' } | { kind: 'ready'; rows: ReceiptSummary[] };

export function useReceipts() {
  const { showToast, toastProps } = useToast();
  const [state, setState] = useState<State>({ kind: 'loading' });

  const load = useCallback(async () => {
    setState(prev => (prev.kind === 'ready' ? prev : { kind: 'loading' }));
    try {
      setState({ kind: 'ready', rows: await listReceipts() });
    } catch (err) {
      if (err instanceof ModuleUnavailableError) {
        setState({ kind: 'unavailable' });
        return;
      }
      console.error('[receipts] load failed');
      setState(prev => (prev.kind === 'ready' ? prev : { kind: 'error' }));
      showToast('No se pudieron actualizar los recibos.', 'danger');
    }
  }, [showToast]);

  useIonViewWillEnter(() => { void load(); }, [load]);
  useEffect(() => onDataChanged(() => { void load(); }), [load]);

  return { state, load, toastProps };
}

export type ReceiptsVM = ReturnType<typeof useReceipts>;
