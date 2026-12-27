import { useIonRouter } from '@ionic/react';
import { useRef, useState } from 'react';
import type { SaveTarget } from '../api/customersApi';
import { saveErrorText } from '../api/errors';
import { setFlash, type Flash } from '../utils/flash';
import { notifyDataChanged } from '../utils/refreshBus';
import { newRequestId } from '../utils/requestId';

type ShowToast = (message: string, color?: 'success' | 'warning' | 'danger') => void;

/** Guardado de un formulario: un solo envío a la vez, y al terminar va a la página indicada con su aviso. */
export function useSave(showToast: ShowToast) {
  const router = useIonRouter();
  const requestId = useRef(newRequestId());
  const running = useRef(false);
  const [saving, setSaving] = useState(false);

  const save = async (
    send: (target: Pick<SaveTarget, 'requestId'>) => Promise<{ goTo: string; flash: Flash }>, isNew: boolean,
  ) => {
    if (running.current) return;
    running.current = true;
    setSaving(true);
    try {
      const { goTo, flash } = await send({ requestId: requestId.current });
      setFlash(flash.message, flash.color);
      notifyDataChanged();
      // Un alta reemplaza su página: al regresar, Ionic conserva las rutas sin :id (…/new) con el formulario ya enviado.
      if (!isNew && router.canGoBack()) router.goBack();
      else router.push(goTo, isNew ? 'forward' : 'back', 'replace');
    } catch (err) {
      showToast(saveErrorText(err), 'danger');
      running.current = false;
      setSaving(false);
    }
  };
  return { saving, save };
}
