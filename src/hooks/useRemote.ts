import { useIonViewDidEnter, useIonViewWillEnter } from '@ionic/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ModuleUnavailableError } from '../api/errors';
import { takeFlash } from '../utils/flash';
import { onDataChanged } from '../utils/refreshBus';
import { useToast } from './useToast';

export type RemoteState<T> = { kind: 'loading' | 'unavailable' | 'error' } | { kind: 'ready'; data: T };

/**
 * Datos de una página: se piden al entrar, cuando algo cambia y cuando cambia `fetcher`
 * (memorizarlo con useCallback). Lo ya visible se queda mientras llega lo nuevo y
 * solo cuenta la última respuesta.
 */
export function useRemote<T>(fetcher: () => Promise<T>) {
  const { showToast, toastProps } = useToast();
  const [state, setState] = useState<RemoteState<T>>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);
  const entered = useRef(false);

  const load = useCallback(async () => {
    const call = ++latest.current;
    setBusy(true);
    setState(prev => (prev.kind === 'ready' ? prev : { kind: 'loading' }));
    try {
      const data = await fetcher();
      if (call === latest.current) setState({ kind: 'ready', data });
    } catch (err) {
      if (call !== latest.current) return;
      if (err instanceof ModuleUnavailableError) {
        setState({ kind: 'unavailable' });
      } else {
        setState(prev => (prev.kind === 'ready' ? prev : { kind: 'error' }));
        showToast('No se pudo actualizar la información.', 'danger');
      }
    } finally {
      if (call === latest.current) setBusy(false);
    }
  }, [fetcher, showToast]);

  useIonViewWillEnter(() => { entered.current = true; void load(); }, [load]);
  useIonViewDidEnter(() => {
    const flash = takeFlash();
    if (flash) showToast(flash.message, flash.color);
  }, [showToast]);
  useEffect(() => { if (entered.current) void load(); }, [load]);
  useEffect(() => onDataChanged(() => { void load(); }), [load]);

  return { state, busy, load, showToast, toastProps };
}
