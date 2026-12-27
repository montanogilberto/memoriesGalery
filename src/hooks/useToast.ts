import { useCallback, useState } from 'react';
import { alertCircle, checkmarkCircle } from 'ionicons/icons';

type ToastColor = 'success' | 'warning' | 'danger';

/** Uso: showToast('Guardado') y <IonToast {...toastProps} /> */
export function useToast() {
  const [toast, setToast] = useState<{ message: string; color: ToastColor } | null>(null);
  const showToast = useCallback(
    (message: string, color: ToastColor = 'success') => setToast({ message, color }), [],
  );
  const toastProps = {
    isOpen: toast !== null,
    message: toast?.message,
    color: toast?.color,
    icon: toast?.color === 'success' ? checkmarkCircle : alertCircle,
    duration: 5000,
    position: 'top' as const,
    onDidDismiss: () => setToast(null),
  };
  return { showToast, toastProps };
}
