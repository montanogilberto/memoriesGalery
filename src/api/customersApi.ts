import { IS_DEMO, MODULES_CONNECTED } from '../utils/appEnv';
import { dayOf } from '../utils/format';
import { ModuleUnavailableError } from './errors';
import { PAGE_SIZE, callModule, findInModule, targetFields, withTexts } from './moduleClient';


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

type Row = Omit<Customer, 'createdDate' | 'updatedAt'> & { created_At: string; updated_at: string | null; summary?: CustomerSummary };

const TEXTS = ['name', 'phone', 'whatsapp', 'email', 'address', 'notes'] as const;
const toCustomer = (r: Row): Customer => ({ ...withTexts(r, [...TEXTS]), createdDate: dayOf(r.created_At), updatedAt: r.updated_at });

const remote = {
  async list(filter: ListFilter) {
    const { eventCustomers, totalCount } = await callModule<{ eventCustomers: CustomerRow[]; totalCount: number }>(
      'eventCustomers', 'list', { ...filter, pageSize: PAGE_SIZE },
    );
    return { rows: eventCustomers.map(r => withTexts(r, ['phone', 'whatsapp'])), totalCount };
  },
  async get(id: number) {
    const found = await findInModule<{ eventCustomer: Row }>('eventCustomers', { eventCustomerId: id });
    return found && { customer: toCustomer(found.eventCustomer), summary: found.eventCustomer.summary! };
  },
  async save(input: CustomerInput, target: SaveTarget) {
    const saved = await callModule<{ eventCustomer: Row; possibleDuplicates: { name: string }[] }>(
      'eventCustomers', 'save', { ...input, ...targetFields('eventCustomerId', target) },
    );
    return { customer: toCustomer(saved.eventCustomer), possibleDuplicates: saved.possibleDuplicates.map(d => d.name) };
  },
  async setActive(id: number, isActive: boolean) {
    await callModule('eventCustomers', 'set_active', { eventCustomerId: id, isActive });
  },
};

/** Clientes compartidos por cotizaciones y recibos. En demostración los datos viven en memoria; el contrato está en docs/contratos-backend.md. */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoCustomers');
  if (!MODULES_CONNECTED) throw new ModuleUnavailableError();
  return remote;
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
