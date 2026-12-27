import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { currentSession, login } from '../api/authApi';
import { SESSION_EXPIRED_EVENT, clearSession, saveSession, type User } from '../utils/session';

interface AuthValue {
  user: User | null;
  /** true mientras se recupera la sesión guardada al abrir la app. */
  restoring: boolean;
  /** true si el servidor cerró la sesión (no si el usuario salió). */
  expired: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [restoring, setRestoring] = useState(true);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const onExpired = () => { setUser(null); setExpired(true); };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    currentSession()
      .then(s => setUser(s?.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setRestoring(false));
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    const session = await login(username, password);
    saveSession(session);
    setExpired(false);
    setUser(session.user);
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setExpired(false);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, restoring, expired, signIn, signOut }),
    [user, restoring, expired, signIn, signOut],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return value;
}
