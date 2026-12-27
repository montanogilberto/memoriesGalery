import { IonSpinner } from '@ionic/react';

/** Texto de un botón que cambia a spinner mientras su acción está en curso. */
export function BusyLabel({ busy, busyText, children }: { busy: boolean; busyText: string; children: string }) {
  return busy ? <><IonSpinner name="crescent" /><span className="app-busy">{busyText}</span></> : <>{children}</>;
}
