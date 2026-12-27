import { API_BASE_URL, COMPANY_ID, IS_DEMO } from '../utils/appEnv';
import {
  SESSION_EXPIRED_EVENT, clearSession, loadSession, saveSession,
  type Session, type StaffRole, type Tokens,
} from '../utils/session';

/** Error cuyo mensaje se puede mostrar tal cual al usuario. */
export class UserFacingError extends Error {}

interface SessionPayload {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRow {
  msg?: string;
  userId?: string | number;
  companyId?: string | number;
  roleCode?: string;
  session?: SessionPayload;
}

const STAFF_ROLES: readonly string[] = ['admin', 'manager', 'employee'];
const TIMEOUT_MS = 20_000;

const toTokens = (s: SessionPayload): Tokens => ({
  accessToken: s.accessToken,
  refreshToken: s.refreshToken,
  expiresAt: Date.now() + s.expiresIn * 1000,
});

const post = (path: string, body: unknown): Promise<Response> =>
  fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

/**
 * Convierte la respuesta de POST /login en sesión, o explica por qué no.
 * El backend es compartido con otros negocios: aquí se rechaza a quien no es
 * personal de esta empresa. Es solo la puerta de la interfaz; cada endpoint de
 * datos debe validar companyId y rol a partir del token.
 */
export function sessionFromLogin(row: LoginRow | undefined, username: string, companyId: number): Session {
  const userId = Number(row?.userId) || 0;
  if (!row || !userId) {
    throw new UserFacingError(
      row?.msg?.toLowerCase().includes('inactive')
        ? 'Tu cuenta está inactiva. Pide ayuda al administrador.'
        : 'Usuario o contraseña incorrectos.',
    );
  }
  const role = (row.roleCode ?? '').trim().toLowerCase();
  if (Number(row.companyId) !== companyId || !STAFF_ROLES.includes(role)) {
    throw new UserFacingError('Tu cuenta no tiene acceso a MEMORIES GALLERY.');
  }
  if (!row.session?.accessToken || !row.session.refreshToken) {
    throw new UserFacingError('El servidor no pudo abrir la sesión. Intenta más tarde.');
  }
  return {
    user: { userId, username, companyId, role: role as StaffRole },
    tokens: toTokens(row.session),
  };
}

/** POST /login */
export async function login(username: string, password: string): Promise<Session> {
  if (import.meta.env.DEV && IS_DEMO) {
    const { demoLoginRow } = await import('../demo/demoBackend');
    return sessionFromLogin(await demoLoginRow(username, password), username, COMPANY_ID);
  }
  if (!COMPANY_ID) {
    throw new UserFacingError('Falta configurar la empresa (VITE_COMPANY_ID). Avisa al administrador.');
  }

  let res: Response;
  try {
    res = await post('/login', { logins: [{ username, password }] });
  } catch {
    throw new UserFacingError('No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.');
  }
  if (!res.ok) {
    console.error('[authApi] login failed:', res.status);
    throw new UserFacingError('El servidor no está disponible. Intenta más tarde.');
  }
  const data = (await res.json()) as { result?: LoginRow[] };
  return sessionFromLogin(data.result?.[0], username, COMPANY_ID);
}

let refreshing: Promise<Session | null> | null = null;

async function refresh(session: Session): Promise<Session | null> {
  let res: Response;
  try {
    res = await post('/auth/refresh', { refreshToken: session.tokens.refreshToken });
  } catch {
    return session; // Sin red la sesión sigue siendo válida; se reintenta después.
  }
  if (res.status === 401) {
    clearSession();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    return null;
  }
  if (!res.ok) return session;
  const renewed = { ...session, tokens: toTokens((await res.json()) as SessionPayload) };
  // Si cerró sesión mientras se renovaba, no la revivas.
  if (!loadSession()) return null;
  saveSession(renewed);
  return renewed;
}

/** Sesión vigente, renovada si está por vencer (POST /auth/refresh); null = iniciar sesión. */
export async function currentSession(): Promise<Session | null> {
  const session = loadSession();
  if (!session || IS_DEMO || session.tokens.expiresAt - Date.now() > 60_000) return session;
  return renewSession();
}

/** Renueva la sesión ahora; varias llamadas a la vez comparten la misma renovación. */
export async function renewSession(): Promise<Session | null> {
  const session = loadSession();
  if (!session) return null;
  refreshing ??= refresh(session).finally(() => { refreshing = null; });
  return refreshing;
}
