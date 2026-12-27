/** Recibos ficticios de `npm run dev:demo`; viven en memoria y se pierden al recargar. */
import type { Receipt, ReceiptInput, ReceiptSummary } from '../api/receiptsApi';
import { addDaysISO, todayISO } from '../utils/format';

const delay = () => new Promise(r => setTimeout(r, 600));
const sum = (input: ReceiptInput) => Math.round(input.items.reduce((a, i) => a + i.amount * 100, 0)) / 100;

const make = (id: number, input: ReceiptInput): Receipt =>
  ({ ...input, paymentReceiptId: id, receiptNumber: id, total: sum(input), status: 'issued' });

export const store: Receipt[] = [
  { ...make(1, {
    receiptDate: addDaysISO(todayISO(), -6), customerName: 'Cliente Ejemplo Uno', customerPhone: '000-000-0000',
    customerAddress: 'Calle Ejemplo 123, Col. Centro', items: [{ description: 'Caminito floral', amount: 1500 }],
  }), eventCustomerId: 1 },
  { ...make(2, {
    receiptDate: addDaysISO(todayISO(), -2), customerName: 'Cliente Ejemplo Dos', customerPhone: '',
    customerAddress: '', items: [
      { description: 'Anticipo de decoración floral', amount: 3200 },
      { description: 'Tripié de bienvenida', amount: 800 },
    ],
  }), eventCustomerId: 2, quotationNumber: 'COT-DEMO-0007' },
];
const requests = new Map<string, Receipt>();

export async function list(filter: { eventCustomerId?: number }): Promise<ReceiptSummary[]> {
  await delay();
  return store.filter(r => !filter.eventCustomerId || r.eventCustomerId === filter.eventCustomerId).reverse();
}

export async function get(id: number): Promise<Receipt | null> {
  await delay();
  return store.find(r => r.paymentReceiptId === id) ?? null;
}

export async function create(input: ReceiptInput, requestId: string): Promise<Receipt> {
  await delay();
  const existing = requests.get(requestId);
  if (existing) return existing;
  const receipt = make(store.length + 1, input);
  store.push(receipt);
  requests.set(requestId, receipt);
  return receipt;
}

export async function cancel(id: number): Promise<Receipt> {
  await delay();
  const i = store.findIndex(r => r.paymentReceiptId === id);
  store[i] = { ...store[i], status: 'cancelled' };
  return store[i];
}
