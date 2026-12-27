import { IS_DEMO } from '../utils/appEnv';
import { ModuleUnavailableError } from './errors';

export interface CustomerInput {
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  /** Internas: nunca se imprimen. */
  notes: string;
}

export interface Customer extends CustomerInput {
  eventCustomerId: number;
  isActive: boolean;
  /** Día de registro 'YYYY-MM-DD'. */
  createdDate: string;
  /** Versión del registro: se devuelve al guardar para no pisar cambios ajenos. */
  updatedAt: string | null;
}

export type CustomerRow = Pick<Customer, 'eventCustomerId' | 'name' | 'phone' | 'whatsapp' | 'isActive'>;

/** Calculado por el backend al consultar; nunca se guarda. */
export interface CustomerSummary {
  totalQuoted: number;
  totalReceived: number;
  outstandingBalance: number;
  quotationCount: number;
  paymentCount: number;
}

export interface ListFilter { search: string; includeInactive: boolean }

/** Sin `id` crea; `requestId` se repite en los reintentos para no crear dos. */
export interface SaveTarget { requestId: string; id?: number; expectedUpdatedAt?: string | null }

/**
 * Clientes compartidos por cotizaciones y recibos.
 * PENDIENTE: conectar a POST /eventCustomers cuando posgmo-factory genere el módulo
 * (prd_eventCustomer.json). Hasta entonces solo funciona en modo demostración.
 */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoCustomers');
  throw new ModuleUnavailableError();
}

export async function listCustomers(filter: ListFilter): Promise<{ rows: CustomerRow[]; totalCount: number }> {
  return (await backend()).list(filter);
}

export async function getCustomer(id: number): Promise<{ customer: Customer; summary: CustomerSummary } | null> {
  return (await backend()).get(id);
}

/** `possibleDuplicates` es un aviso (mismo teléfono o correo), nunca un bloqueo. */
export async function saveCustomer(
  input: CustomerInput, target: SaveTarget,
): Promise<{ customer: Customer; possibleDuplicates: string[] }> {
  return (await backend()).save(input, target);
}

/** Un cliente nunca se borra: se desactiva y conserva su historial. */
export async function setCustomerActive(id: number, isActive: boolean): Promise<void> {
  return (await backend()).setActive(id, isActive);
}
