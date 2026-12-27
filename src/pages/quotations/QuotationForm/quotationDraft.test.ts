import { expect, it } from 'vitest';
import type { Quotation } from '../../../api/quotationsApi';
import { emptyDraft, parsePercent, parseQuantity, toDraft, toQuotationInput, type QuotationDraft } from './quotationDraft';

const draft = (over: Partial<QuotationDraft> = {}): QuotationDraft => ({
  ...emptyDraft(), customerName: ' Ana ', items: [{ key: 1, concept: ' Set ', description: '', quantity: '1.5', unitPrice: '1,000' }], ...over,
});

it('converts a valid draft', () => {
  expect(toQuotationInput(draft(), 1500)).toMatchObject({
    input: { customerName: 'Ana', eventDate: null, discountType: null, discountValue: null, additionalCharges: 0, depositPercent: 50, items: [{ concept: 'Set', quantity: 1.5, unitPrice: 1000 }] },
  });
});

const item = (over: object) => ({ items: [{ key: 1, concept: 'Set', description: '', quantity: '1', unitPrice: '5', ...over }] });
it.each([
  ['no customer', { customerName: ' ' }, 'nombre del cliente'],
  ['a bad e-mail', { customerEmail: 'ana@' }, 'correo'],
  ['no concept', item({ concept: '' }), 'concepto 1'],
  ['a zero quantity', item({ quantity: '0' }), 'cantidad'],
  ['a missing price', item({ unitPrice: '' }), 'precio del concepto 1'],
  ['a discount above the subtotal', { discountType: 'amount', discountValue: '1,501' }, 'mayor que el subtotal'],
  ['a percentage above 100', { discountType: 'percent', discountValue: '101' }, 'entre 0 y 100'],
  ['a charge without a label', { additionalCharges: '200' }, 'qué es el cargo'],
  ['no deposit', { depositPercent: '' }, 'anticipo'],
] as [string, Partial<QuotationDraft>, string][])('refuses %s', (_name, over, message) => {
  expect(toQuotationInput(draft(over), 1500)).toMatchObject({ problem: expect.stringContaining(message) });
});

it('round-trips a stored quotation', () => {
  const result = toQuotationInput(draft({ discountType: 'percent', discountValue: '12.5', additionalCharges: '200', additionalChargesLabel: 'Traslado', eventDate: '2027-01-02' }), 1500);
  if (!('input' in result)) throw new Error(result.problem);
  expect(toQuotationInput(toDraft(result.input as Quotation), 1500)).toEqual(result);
});

it('reads quantities and percentages', () => {
  expect(['2', '1.5', '0', '-1', 'x', '1.234'].map(parseQuantity)).toEqual([2, 1.5, null, null, null, null]);
  expect(['50', '33.5', '100.01', ''].map(parsePercent)).toEqual([50, 33.5, null, null]);
});
