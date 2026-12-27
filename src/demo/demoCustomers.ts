/** Clientes ficticios de `npm run dev:demo`; viven en memoria y se pierden al recargar. */
import type { Customer, CustomerInput, CustomerRow, CustomerSummary, ListFilter, SaveTarget } from '../api/customersApi';
import { StaleError } from '../api/errors';
import { addDaysISO, todayISO } from '../utils/format';
import { quotationRows } from './demoBackend';
import { store as receipts } from './demoReceipts';

const delay = () => new Promise(r => setTimeout(r, 600));
const digits = (s: string) => s.replace(/\D/g, '');

const store: Customer[] = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho'].map((n, i) => ({
  eventCustomerId: i + 1, name: `Cliente Ejemplo ${n}`, phone: `000-000-000${i + 1}`, whatsapp: '',
  email: i === 0 ? 'ejemplo@example.com' : '', address: i === 0 ? 'Calle Ejemplo 123, Col. Centro' : '', notes: '',
  isActive: i !== 7, createdDate: addDaysISO(todayISO(), -50 + i * 5), updatedAt: null,
}));
const requests = new Map<string, Customer>();

const cents = (n: number) => Math.round(n * 100) / 100;
const total = (rows: { total: number }[]) => cents(rows.reduce((a, r) => a + r.total, 0));

function summary(id: number): CustomerSummary {
  const quoted = quotationRows().filter(q => q.eventCustomerId === id && ['sent', 'accepted', 'reserved', 'completed'].includes(q.status));
  const paid = receipts.filter(r => r.eventCustomerId === id && r.status === 'issued');
  const owed = quoted.filter(q => q.status !== 'sent');
  const paidOnOwed = paid.filter(r => owed.some(q => q.quotationNumber === r.quotationNumber));
  return {
    totalQuoted: total(quoted), totalReceived: total(paid), outstandingBalance: cents(total(owed) - total(paidOnOwed)),
    quotationCount: quoted.length, paymentCount: paid.length,
  };
}

export async function list({ search, includeInactive }: ListFilter): Promise<{ rows: CustomerRow[]; totalCount: number }> {
  await delay();
  const q = search.trim().toLowerCase();
  const rows = store
    .filter(c => (includeInactive || c.isActive) && [c.name, c.phone, c.email].some(v => v.toLowerCase().includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return { rows, totalCount: rows.length };
}

export async function get(id: number) {
  await delay();
  const customer = store.find(c => c.eventCustomerId === id);
  return customer ? { customer, summary: summary(id) } : null;
}

export async function save(input: CustomerInput, { id, requestId, expectedUpdatedAt }: SaveTarget) {
  await delay();
  let customer = requests.get(requestId);
  if (id !== undefined) {
    const i = store.findIndex(c => c.eventCustomerId === id);
    if (store[i].updatedAt !== expectedUpdatedAt) throw new StaleError();
    customer = store[i] = { ...store[i], ...input, updatedAt: new Date().toISOString() };
  } else if (!customer) {
    customer = { ...input, eventCustomerId: store.length + 1, isActive: true, createdDate: todayISO(), updatedAt: null };
    store.push(customer);
    requests.set(requestId, customer);
  }
  const saved = customer;
  const phones = [saved.phone, saved.whatsapp].map(digits).filter(Boolean);
  const possibleDuplicates = store
    .filter(c => c.eventCustomerId !== saved.eventCustomerId && c.isActive
      && ([c.phone, c.whatsapp].some(p => phones.includes(digits(p))) || (!!saved.email && c.email.toLowerCase() === saved.email.toLowerCase())))
    .slice(0, 5).map(c => c.name);
  return { customer: saved, possibleDuplicates };
}

export async function setActive(id: number, isActive: boolean): Promise<void> {
  await delay();
  const i = store.findIndex(c => c.eventCustomerId === id);
  store[i] = { ...store[i], isActive, updatedAt: new Date().toISOString() };
}
