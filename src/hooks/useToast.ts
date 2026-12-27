import { useCallback, useEffect, useRef, useState } from 'react';
import { alertCircle, checkmarkCircle } from 'ionicons/icons';

type ToastColor = 'success' | 'warning' | 'danger';
interface Notice { message: string; color: ToastColor }

/** Uso: showToast('Guardado') y <IonToast {...toastProps} /> */
export function useToast() {
  const [toast, setToast] = useState<(Notice & { open: boolean }) | null>(null);
  /** true solo cuando el aviso ya se pintó abierto: antes de eso basta con cambiar su texto. */
  const showing = useRef(false);
  const next = useRef<Notice | null>(null);
  useEffect(() => { if (toast?.open) showing.current = true; }, [toast]);

  /** Si ya hay un aviso, lo cierra primero: cambiarlo mientras se cierra haría que el nuevo se perdiera. */
  const showToast = useCallback((message: string, color: ToastColor = 'success') => {
    if (showing.current) {
      next.current = { message, color };
      setToast(t => t && { ...t, open: false });
      return;
    }
    setToast({ message, color, open: true });
  }, []);

  const onDidDismiss = () => {
    const following = next.current;
    next.current = null;
    showing.current = false;
    setToast(following && { ...following, open: true });
  };

  const toastProps = {
    isOpen: toast?.open ?? false,
    message: toast?.message,
    color: toast?.color,
    icon: toast?.color === 'success' ? checkmarkCircle : alertCircle,
    duration: 5000,
    position: 'top' as const,
    onDidDismiss,
  };
  return { showToast, toastProps };
}
