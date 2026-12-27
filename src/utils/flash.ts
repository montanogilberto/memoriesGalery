/** Aviso que sobrevive a un cambio de página: lo deja quien guarda y lo muestra la página de destino. */
export interface Flash { message: string; color: 'success' | 'warning' }

let pending: Flash | null = null;

export const setFlash = (message: string, color: Flash['color'] = 'success'): void => { pending = { message, color }; };

export function takeFlash(): Flash | null {
  const flash = pending;
  pending = null;
  return flash;
}
