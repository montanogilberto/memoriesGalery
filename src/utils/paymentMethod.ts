import type { PaymentMethod } from '../api/receiptsApi';

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  cash: 'Efectivo', transfer: 'Transferencia', card: 'Tarjeta', other: 'Otro',
};
