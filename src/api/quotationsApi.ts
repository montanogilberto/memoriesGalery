import { ModuleUnavailableError } from './errors';
import { IS_DEMO } from '../utils/appEnv';

export type QuotationStatus =
  | 'draft' | 'sent' | 'accepted' | 'rejected' | 'reserved' | 'completed' | 'cancelled';

export interface QuotationSummary {
  quotationId: number;
  quotationNumber: string;
  customerName: string;
  eventCustomerId: number | null;
  /** Días de calendario 'YYYY-MM-DD'. */
  createdDate: string;
  eventDate: string | null;
  total: number;
  deposit: number;
  remainingBalance: number;
  status: QuotationStatus;
}

/**
 * Cotizaciones de la empresa.
 * PENDIENTE: conectar cuando exista el módulo `quotations` del backend (se genera
 * con posgmo-factory). Hasta entonces avisa que no hay datos, nunca devuelve ceros.
 */
export async function listQuotations(filter: { eventCustomerId?: number } = {}): Promise<QuotationSummary[]> {
  if (import.meta.env.DEV && IS_DEMO) return (await import('../demo/demoBackend')).demoQuotations(filter);
  throw new ModuleUnavailableError();
}
