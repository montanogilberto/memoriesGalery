/** Backend ficticio de `npm run dev:demo`. Solo se importa en desarrollo; nunca llega al build. */
import type { LoginRow } from '../api/authApi';
import type { QuotationStatus, QuotationSummary } from '../api/quotationsApi';
import { COMPANY_ID } from '../utils/appEnv';
import { addDaysISO, todayISO } from '../utils/format';

const delay = () => new Promise(r => setTimeout(r, 700));

export async function demoLoginRow(username: string, password: string): Promise<LoginRow> {
  await delay();
  if (!['demo', 'empleado'].includes(username) || password !== 'demo') return { msg: 'User Invalid' };
  return {
    userId: 1, companyId: COMPANY_ID, roleCode: username === 'demo' ? 'admin' : 'employee',
    session: { accessToken: 'demo', refreshToken: 'demo', expiresIn: 1800 },
  };
}

export async function demoQuotations(filter: { eventCustomerId?: number }): Promise<QuotationSummary[]> {
  await delay();
  return quotationRows().filter(q => !filter.eventCustomerId || q.eventCustomerId === filter.eventCustomerId);
}

export function quotationRows(): QuotationSummary[] {
  const today = todayISO();
  const rows: [string, number, number | null, number, QuotationStatus][] = [
    // cliente, creada hace N días, evento en N días, total, estado
    ['Cliente Ejemplo Uno', 0, 34, 2300, 'draft'],
    ['Cliente Ejemplo Dos', 1, 21, 8450, 'accepted'],
    ['Cliente Ejemplo Tres', 3, 9, 12800, 'reserved'],
    ['Cliente Ejemplo Cuatro', 5, null, 3200, 'sent'],
    ['Cliente Ejemplo Cinco', 8, 15, 6900, 'accepted'],
    ['Cliente Ejemplo Seis', 16, 2, 18500, 'reserved'],
    ['Cliente Ejemplo Siete', 30, -4, 5400, 'completed'],
    ['Cliente Ejemplo Ocho', 41, -10, 4100, 'rejected'],
  ];
  return rows.map(([customerName, ago, inDays, total, status], i) => ({
    quotationId: i + 1,
    quotationNumber: `COT-DEMO-${String(rows.length - i).padStart(4, '0')}`,
    customerName,
    eventCustomerId: i + 1,
    createdDate: addDaysISO(today, -ago),
    eventDate: inDays === null ? null : addDaysISO(today, inDays),
    total,
    deposit: total / 2,
    remainingBalance: total / 2,
    status,
  }));
}
