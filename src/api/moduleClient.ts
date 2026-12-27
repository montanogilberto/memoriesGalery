import { API_BASE_URL } from '../utils/appEnv';
import { currentSession, renewSession } from './authApi';
import { DuplicateError, ModuleUnavailableError, PossibleDuplicateError, RefusedError, StaleError } from './errors';
import type { Session } from '../utils/session';

type Module = 'eventCustomers' | 'eventCatalogItems' | 'quotations' | 'paymentReceipts';

/** Rechazo del backend: { error, code } de una regla, o { detail } de la ruta o el guard. */
interface Refusal { error?: string; code?: string; field?: string | null; lineNumber?: number | null; detail?: unknown }

const TIMEOUT_MS = 20_000;
export const PAGE_SIZE = 100;

/** El registro pedido no existe (o es de otra empresa: se responde igual). */
export class NotFoundError extends RefusedError {}

/** Traduce un rechazo a un error que las pantallas ya saben mostrar. */
export function refusal(status: number, body: Refusal): Error {
  const message = body.error ?? '';
  switch (body.code) {
    case 'STALE': case 'STALE_DRAFT': return new StaleError();
    case 'POSSIBLE_DUPLICATE': return new PossibleDuplicateError();
    case 'FEATURE_DISABLED': return new ModuleUnavailableError();
    case 'DUPLICATE': return body.field === 'name' ? new DuplicateError() : new RefusedError(message);
    // Con `field` falta un dato ligado (cliente, cotización), no el registro mismo.
    case 'NOT_FOUND': return body.field ? new RefusedError(message) : new NotFoundError(message);
    case 'INTERNAL': return new Error('internal');
    default:
  }
  if (body.code && message) return new RefusedError(body.lineNumber ? `Concepto ${body.lineNumber}: ${message}.` : message);
  if (status === 401) return new RefusedError('Tu sesión venció. Vuelve a iniciar sesión.');
  if (status === 403) return new RefusedError('Tu cuenta no tiene permiso para esto.');
  // Sin código, la ruta no existe: el módulo no está instalado en ese servidor.
  if (status === 404) return new ModuleUnavailableError();
  return new Error(`HTTP ${status}`);
}

const send = (module: Module, session: Session, row: Record<string, unknown>) => fetch(`${API_BASE_URL}/${module}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${session.tokens.accessToken}` },
  body: JSON.stringify({ [module]: [{ ...row, companyId: session.user.companyId, userId: session.user.userId }] }),
  signal: AbortSignal.timeout(TIMEOUT_MS),
});

/** Una acción de un módulo. Los datos viajan solo en el cuerpo y nunca se registran. */
export async function callModule<T>(module: Module, action: string, fields: Record<string, unknown> = {}): Promise<T> {
  let session = await currentSession();
  if (!session) throw refusal(401, {});
  const row = { ...fields, action };
  let res = await send(module, session, row);
  if (res.status === 401) {
    // El servidor la dio por vencida antes que este equipo: se renueva y se intenta una sola vez más.
    session = await renewSession();
    if (!session) throw refusal(401, {});
    res = await send(module, session, row);
  }
  const body = (await res.json().catch(() => ({}))) as T & Refusal;
  if (!res.ok || body.error) {
    console.error(`[${module}] ${action} refused:`, res.status, body.code ?? '');
    throw refusal(res.status, body);
  }
  return body;
}

/** Como callModule, pero null si el registro no existe. */
export async function findInModule<T>(module: Module, fields: Record<string, unknown>): Promise<T | null> {
  try {
    return await callModule<T>(module, 'get', fields);
  } catch (err) {
    if (err instanceof NotFoundError) return null;
    throw err;
  }
}

/** Los textos vacíos llegan como null y las pantallas usan ''. */
export const withTexts = <T extends object>(row: T, keys: (keyof T)[]): T =>
  ({ ...row, ...Object.fromEntries(keys.map(k => [k, row[k] ?? ''])) });

/** Destino de un guardado: crea con el identificador de la solicitud, o edita la versión que se leyó. */
export const targetFields = (idField: string, { id, requestId, expectedUpdatedAt }: { requestId: string; id?: number; expectedUpdatedAt?: string | null }) =>
  (id === undefined ? { clientRequestId: requestId } : { [idField]: id, expectedUpdatedAt: expectedUpdatedAt ?? null });
