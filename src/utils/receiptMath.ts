/** Mismas cuentas que sp_paymentReceipts, en centavos: el backend siempre recalcula. */
const cents = (n: number) => Math.round(n * 100);

export interface ReceiptAmountsInput { items: { amount: number }[]; discountAmount: number; additionalCharges: number }

export function receiptAmounts(r: ReceiptAmountsInput): { subtotal: number; total: number } {
  const subtotal = r.items.reduce((sum, i) => sum + cents(i.amount), 0);
  return { subtotal: subtotal / 100, total: (subtotal - cents(r.discountAmount) + cents(r.additionalCharges)) / 100 };
}

/** Cuenta de la cotización vista desde un pago. */
export interface ReceiptBalance {
  quotationTotal: number;
  previousPaid: number;
  currentPayment: number;
  cumulativePaid: number;
  remainingBalance: number;
}

export function receiptBalance(quotationTotal: number, previousPaid: number, currentPayment: number): ReceiptBalance {
  const cumulative = cents(previousPaid) + cents(currentPayment);
  return {
    quotationTotal, previousPaid, currentPayment, cumulativePaid: cumulative / 100, remainingBalance: (cents(quotationTotal) - cumulative) / 100,
  };
}
