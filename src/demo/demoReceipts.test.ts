import { beforeAll, expect, it, vi } from 'vitest';
import type { ReceiptInput } from '../api/receiptsApi';
import { PossibleDuplicateError, StaleError } from '../api/errors';
import { todayISO } from '../utils/format';
import { newRequestId } from '../utils/requestId';
import * as quotations from './demoQuotations';
import * as receipts from './demoReceipts';

beforeAll(() => { vi.stubGlobal('setTimeout', (f: () => void) => queueMicrotask(f)); });

const input = (amount: number, over: Partial<ReceiptInput> = {}): ReceiptInput => ({
  eventCustomerId: null, quotationId: null, customerName: 'Ana', customerPhone: '', customerAddress: '', eventDate: null, eventType: '',
  paymentDate: todayISO(), paymentMethod: 'cash', paymentReference: '', notes: '', items: [{ description: 'Pago', amount }],
  discountAmount: 0, additionalCharges: 0, additionalChargesLabel: '', ...over,
});
const register = (amount: number, over?: Partial<ReceiptInput>) => receipts.saveDraft(input(amount, over), { requestId: newRequestId() });
const confirm = async (amount: number, over?: Partial<ReceiptInput>) => {
  const r = await register(amount, over);
  return receipts.confirm(r.paymentReceiptId, r.updatedAt, false);
};
/** Cotización de demostración 8: $2,300.00, en borrador. */
const accept = async () => {
  await quotations.changeStatus(8, 'send', '');
  await quotations.changeStatus(8, 'accept', '');
};

it('follows the acceptance example: 2,300 with 500 and then 650', async () => {
  await expect(register(500, { quotationId: 8 })).rejects.toThrow('no admite pagos');
  await accept();
  const draft = await register(500, { quotationId: 8 });
  expect((await quotations.get(8))?.paidAmount).toBe(0);
  await expect(receipts.issue(draft.paymentReceiptId)).rejects.toThrow('Confirma primero');

  const first = await receipts.issue((await receipts.confirm(draft.paymentReceiptId, null, false)).paymentReceiptId);
  const second = await receipts.issue((await confirm(650, { quotationId: 8 })).paymentReceiptId);
  expect(second.balance).toEqual({ quotationTotal: 2300, previousPaid: 500, currentPayment: 650, cumulativePaid: 1150, remainingBalance: 1150 });
  expect(second.eventCustomerId).toBe(1);

  await expect(confirm(1150.01, { quotationId: 8 })).rejects.toThrow('$1,150.00');
  await confirm(1150, { quotationId: 8 });
  expect(await quotations.get(8)).toMatchObject({ balanceDue: 0, paymentStatus: 'paid' });

  const cancelled = await receipts.cancel(first.paymentReceiptId, 'Error de captura');
  expect(cancelled).toMatchObject({ status: 'cancelled', receiptNumber: first.receiptNumber, balance: first.balance });
  expect((await quotations.get(8))?.balanceDue).toBe(500);
  expect((await receipts.get(second.paymentReceiptId))?.balance).toEqual(second.balance);
});

it('numbers each receipt once', async () => {
  const [a, b] = [await confirm(10), await confirm(20)];
  const [x, y] = [await receipts.issue(a.paymentReceiptId), await receipts.issue(b.paymentReceiptId)];
  expect(x.receiptNumber).not.toBe(y.receiptNumber);
  expect((await receipts.issue(a.paymentReceiptId)).receiptNumber).toBe(x.receiptNumber);
});

it('warns about an equal payment and accepts it when repeated on purpose', async () => {
  await confirm(77);
  const again = await register(77);
  await expect(receipts.confirm(again.paymentReceiptId, null, false)).rejects.toBeInstanceOf(PossibleDuplicateError);
  expect((await receipts.confirm(again.paymentReceiptId, null, true)).status).toBe('confirmed');
});

it('never confirms a draft that changed after it was read, nor edits a confirmed one', async () => {
  const r = await register(30);
  const edited = await receipts.saveDraft(input(31), { requestId: newRequestId(), id: r.paymentReceiptId, expectedUpdatedAt: null });
  await expect(receipts.confirm(r.paymentReceiptId, null, false)).rejects.toBeInstanceOf(StaleError);
  await receipts.confirm(r.paymentReceiptId, edited.updatedAt, false);
  await expect(receipts.saveDraft(input(32), { requestId: newRequestId(), id: r.paymentReceiptId })).rejects.toThrow('no se puede editar');
  await expect(receipts.discard(r.paymentReceiptId)).rejects.toThrow('cambió');
  await expect(receipts.cancel(r.paymentReceiptId, '')).rejects.toThrow('motivo');
});

it('returns the same payment for a repeated request', async () => {
  const requestId = newRequestId();
  const ids = [await receipts.saveDraft(input(5), { requestId }), await receipts.saveDraft(input(5), { requestId })].map(r => r.paymentReceiptId);
  expect(ids[0]).toBe(ids[1]);
});
