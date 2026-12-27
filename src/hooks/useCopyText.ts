type ShowToast = (message: string, color?: 'success' | 'warning' | 'danger') => void;

/** Copia un mensaje para pegarlo en WhatsApp o correo. */
export const useCopyText = (showToast: ShowToast) => async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Mensaje copiado.');
  } catch {
    showToast('No se pudo copiar el mensaje.', 'danger');
  }
};
