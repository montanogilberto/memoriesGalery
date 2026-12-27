import { useEffect, useState, type FormEvent } from 'react';
import { UserFacingError } from '../../../api/authApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../hooks/useToast';

export function useLogin() {
  const { signIn, expired } = useAuth();
  const { showToast, toastProps } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expired) showToast('Tu sesión expiró. Inicia sesión de nuevo.', 'warning');
  }, [expired, showToast]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!username.trim() || !password) {
      showToast('Escribe tu usuario y tu contraseña.', 'warning');
      return;
    }
    setLoading(true);
    try {
      await signIn(username.trim(), password);
    } catch (err) {
      showToast(
        err instanceof UserFacingError ? err.message : 'No se pudo iniciar sesión. Intenta de nuevo.', 'danger',
      );
      setLoading(false);
    }
  };

  return {
    username, setUsername, password, setPassword, showPassword,
    toggleShowPassword: () => setShowPassword(v => !v),
    loading, submit, toastProps,
  };
}

export type LoginVM = ReturnType<typeof useLogin>;
