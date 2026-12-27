/** Sesión guardada en el dispositivo. Nunca imprimir este objeto: contiene los tokens. */
export type StaffRole = 'admin' | 'manager' | 'employee';

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: 'Administrador',
  manager: 'Gerente',
  employee: 'Empleado',
};

/** Solo decide qué botones se ven; el backend valida el permiso con el token. */
export const canManage = (role: StaffRole | undefined): boolean => role === 'admin' || role === 'manager';

export interface User {
  userId: number;
  username: string;
  companyId: number;
  role: StaffRole;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  /** Epoch en ms. */
  expiresAt: number;
}

export interface Session {
  user: User;
  tokens: Tokens;
}

export const SESSION_EXPIRED_EVENT = 'memories-gallery-session-expired';
const KEY = 'memories_gallery_session';

export function loadSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null;
    return s?.user?.userId && s.tokens?.refreshToken ? s : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}
