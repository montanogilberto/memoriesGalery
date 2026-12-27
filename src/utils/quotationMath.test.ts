import { expect, it } from 'vitest';
import { fmtPercent, lineTotal, quotationAmounts, type AmountsInput } from './quotationMath';

const input = (over: Partial<AmountsInput> = {}): AmountsInput => ({
  items: [{ quantity: 1, unitPrice: 1500 }, { quantity: 2, unitPrice: 400 }],
  discountType: null, discountValue: null, additionalCharges: 0, depositPercent: 50, ...over,
});

it('matches the example of the specification', () => {
  expect(quotationAmounts(input())).toEqual({ subtotal: 2300, discountAmount: 0, total: 2300, depositAmount: 1150, remainingBalance: 1150 });
});

it('applies the discount before the additional charges', () => {
  expect(quotationAmounts(input({ discountType: 'percent', discountValue: 10, additionalCharges: 200 })))
    .toMatchObject({ discountAmount: 230, total: 2270, depositAmount: 1135 });
  expect(quotationAmounts(input({ discountType: 'amount', discountValue: 300.5 }))).toMatchObject({ total: 1999.5 });
});

it('rounds halves up without floating point drift', () => {
  expect(lineTotal({ quantity: 1.15, unitPrice: 1.1 })).toBe(1.27);
  expect(lineTotal({ quantity: 0.5, unitPrice: 0.01 })).toBe(0.01);
  expect(quotationAmounts(input({ items: [{ quantity: 3, unitPrice: 0.1 }] })).subtotal).toBe(0.3);
  const odd = quotationAmounts(input({ items: [{ quantity: 1, unitPrice: 0.05 }] }));
  expect(odd).toMatchObject({ depositAmount: 0.03, remainingBalance: 0.02 });
});

it('prints a percentage without trailing zeros', () => {
  expect([50, 33.5, 12.25].map(fmtPercent)).toEqual(['50%', '33.5%', '12.25%']);
});
