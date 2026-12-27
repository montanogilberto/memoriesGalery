import {
  IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonModal, IonProgressBar, IonSearchbar, IonTitle, IonToolbar,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { PageLoader } from './PageLoader';

export interface PickerRow<T> { key: number; title: string; detail?: string; end?: string; value: T }

interface Props<T> {
  isOpen: boolean;
  title: string;
  placeholder: string;
  /** Memorizar con useCallback: se vuelve a llamar cuando cambia. */
  search: (text: string) => Promise<PickerRow<T>[]>;
  /** Si es asíncrona, la lista se bloquea hasta que termina. */
  onPick: (value: T) => void | Promise<void>;
  onClose: () => void;
}

type State<T> = { kind: 'loading' | 'error' } | { kind: 'ready'; rows: PickerRow<T>[] };

/** Lista con búsqueda para elegir un registro guardado. */
export function PickerModal<T>({ isOpen, title, placeholder, search, onPick, onClose }: Props<T>) {
  const [text, setText] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State<T>>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    setBusy(true);
    search(text)
      .then(rows => { if (active) setState({ kind: 'ready', rows }); }, () => { if (active) setState({ kind: 'error' }); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [isOpen, text, search, attempt]);

  const pick = async (value: T) => {
    setBusy(true);
    try {
      await onPick(value);
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={() => { setText(''); onClose(); }}>
      <IonHeader>
        <IonToolbar className="app-toolbar">
          <IonTitle>{title}</IonTitle>
          <IonButtons slot="end"><IonButton onClick={onClose}>Cerrar</IonButton></IonButtons>
          {busy && state.kind === 'ready' && <IonProgressBar type="indeterminate" aria-label="Cargando" />}
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="app-page">
          <div className="app-tools">
            <IonSearchbar placeholder={placeholder} aria-label={placeholder} debounce={300} maxlength={80} value={text} onIonInput={e => setText(e.detail.value ?? '')} />
          </div>
          {state.kind === 'loading' && <PageLoader text="Cargando…" />}
          {state.kind === 'error' && (
            <>
              <p className="app-note">No se pudo cargar la lista.</p>
              <IonButton disabled={busy} onClick={() => setAttempt(n => n + 1)}>Reintentar</IonButton>
            </>
          )}
          {state.kind === 'ready' && state.rows.length === 0 && <p className="app-note">Sin resultados.</p>}
          {state.kind === 'ready' && state.rows.length > 0 && (
            <IonList lines="none">
              {state.rows.map(r => (
                <IonItem key={r.key} button detail={false} disabled={busy} onClick={() => { void pick(r.value); }}>
                  <IonLabel className="ion-text-wrap"><h3>{r.title}</h3>{r.detail && <p>{r.detail}</p>}</IonLabel>
                  {r.end && <span slot="end">{r.end}</span>}
                </IonItem>
              ))}
            </IonList>
          )}
        </div>
      </IonContent>
    </IonModal>
  );
}
