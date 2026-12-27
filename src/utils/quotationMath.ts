/** Mismas fórmulas que sp_quotations: el backend siempre recalcula; aquí son para la vista previa. */
export interface PricedItem { quantity: number; unitPrice: number }

export interface AmountsInput {
  items: PricedItem[];
  discountType: 'amount' | 'percent' | null;
  discountValue: number | null;
  additionalCharges: number;
  depositPercent: number;
}

const hundredths = (n: number): bigint => BigInt(Math.round(n * 100));
/** a × b / divisor con redondeo al más cercano (mitades hacia arriba), en enteros: sin errores de punto flotante. */
const scaled = (a: bigint, b: bigint, divisor: bigint): bigint => (a * b * 2n + divisor) / (divisor * 2n);
const pesos = (cents: bigint): number => Number(cents) / 100;

const lineCents = (i: PricedItem): bigint => scaled(hundredths(i.quantity), hundredths(i.unitPrice), 100n);
export const lineTotal = (i: PricedItem): number => pesos(lineCents(i));

export function quotationAmounts(q: AmountsInput) {
  const subtotal = q.items.reduce((sum, i) => sum + lineCents(i), 0n);
  const value = hundredths(q.discountValue ?? 0);
  const discount = q.discountType === 'percent' ? scaled(subtotal, value, 10_000n) : q.discountType === 'amount' ? value : 0n;
  const total = subtotal - discount + hundredths(q.additionalCharges);
  const deposit = scaled(total > 0n ? total : 0n, hundredths(q.depositPercent), 10_000n);
  return {
    subtotal: pesos(subtotal), discountAmount: pesos(discount), total: pesos(total),
    depositAmount: pesos(deposit), remainingBalance: pesos(total - deposit),
  };
}

export type QuotationAmounts = ReturnType<typeof quotationAmounts>;

/** 50 → "50%", 33.5 → "33.5%" */
export const fmtPercent = (n: number): string => `${Number(n.toFixed(2))}%`;
