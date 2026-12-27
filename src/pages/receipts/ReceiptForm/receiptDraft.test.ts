import { expect, it } from 'vitest';
import type { Receipt } from '../../../api/receiptsApi';
import { addDaysISO, todayISO } from '../../../utils/format';
import { emptyDraft, previewAmounts, toDraft, toReceiptInput, type ReceiptDraft } from './receiptDraft';

const draft = (over: Partial<ReceiptDraft> = {}): ReceiptDraft => ({
  ...emptyDraft(), customerName: ' Ana ', paymentMethod: 'cash',
  items: [{ key: 1, description: 'Set', amount: '0.10' }, { key: 2, description: 'Flores', amount: '2,650.20' }], ...over,
});

it('totals without floating point drift', () => {
  expect(previewAmounts(draft()).total).toBe(2650.3);
});

it('trims and converts a valid draft', () => {
  expect(toReceiptInput(draft(), 7)).toMatchObject({
    input: { customerName: 'Ana', quotationId: 7, items: [{ amount: 0.1 }, { amount: 2650.2 }] },
  });
});

it.each([
  ['no customer', { customerName: '  ' }, 'nombre'],
  ['no date', { paymentDate: '' }, 'fecha'],
  ['a future date', { paymentDate: addDaysISO(todayISO(), 1) }, 'futura'],
  ['a discount above the subtotal', { discountAmount: '2,650.31' }, 'mayor que el subtotal'],
  ['a free payment', { discountAmount: '2,650.30' }, 'mayor que cero'],
  ['a charge without a label', { additionalCharges: '100' }, 'qué es el cargo'],
  ['no payment method', { paymentMethod: null }, 'forma de pago'],
  ['a card number', { paymentMethod: 'card', paymentReference: '0000 0000-0000 0' }, 'número de tarjeta'],
  ['a card number as other', { paymentMethod: 'other', paymentReference: 'x0000000000000' }, 'número de tarjeta'],
  ['no description', { items: [{ key: 1, description: '', amount: '5' }] }, 'descripción del concepto 1'],
  ['no amount', { items: [{ key: 1, description: 'Set', amount: '' }] }, 'importe válido en el concepto 1'],
  ['a zero amount', { items: [{ key: 1, description: 'Set', amount: '0' }] }, 'importe válido'],
] as [string, Partial<ReceiptDraft>, string][])('refuses %s', (_name, over, message) => {
  expect(toReceiptInput(draft(over), null)).toMatchObject({ problem: expect.stringContaining(message) });
});

it.each([
  ['a full tracking key', 'transfer', ' 012345678901234567890123456789 ', '012345678901234567890123456789'],
  ['a key with letters', 'transfer', 'ABCD12345678901234567890', 'ABCD12345678901234567890'],
  ['a 12-digit authorization', 'card', '000000000000', '000000000000'],
  ['no reference for cash', 'cash', 'left over', ''],
] as const)('keeps %s', (_name, paymentMethod, paymentReference, stored) => {
  expect(toReceiptInput(draft({ paymentMethod, paymentReference }), null)).toMatchObject({ input: { paymentMethod, paymentReference: stored } });
});

it('round-trips a stored payment', () => {
  const result = toReceiptInput(draft({ discountAmount: '50.30', additionalCharges: '200', additionalChargesLabel: 'Traslado', eventDate: '2027-01-02' }), 7);
  if (!('input' in result)) throw new Error(result.problem);
  expect(toReceiptInput(toDraft(result.input as Receipt), 7)).toEqual(result);
});
