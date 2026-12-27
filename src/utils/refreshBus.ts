/** "Algo cambió, recarga": emitir tras cada mutación exitosa; las páginas con datos escuchan. */
const EVENT = 'memories-gallery-data-changed';

export function notifyDataChanged(): void {
  window.dispatchEvent(new Event(EVENT));
}

/** Suscribe y devuelve la función para desuscribir. */
export function onDataChanged(handler: () => void): () => void {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
