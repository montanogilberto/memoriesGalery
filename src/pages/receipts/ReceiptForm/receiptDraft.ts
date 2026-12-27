import type { PaymentMethod, Receipt, ReceiptInput } from '../../../api/receiptsApi';
import { parseMoney, todayISO } from '../../../utils/format';
import { receiptAmounts } from '../../../utils/receiptMath';

export interface DraftItem { key: number; description: string; amount: string }

/** Lo que se está escribiendo: importes como texto hasta validarlos. La cotización se maneja aparte. */
export type ReceiptDraft = Omit<
  ReceiptInput, 'quotationId' | 'paymentMethod' | 'eventDate' | 'items' | 'discountAmount' | 'additionalCharges'
> & {
  paymentMethod: PaymentMethod | null;
  eventDate: string;
  discountAmount: string;
  additionalCharges: string;
  items: DraftItem[];
};

export const newItem = (key: number, description = ''): DraftItem => ({ key, description, amount: '' });

export const emptyDraft = (): ReceiptDraft => ({
  eventCustomerId: null, customerName: '', customerPhone: '', customerAddress: '', eventDate: '', eventType: '', paymentDate: todayISO(),
  paymentMethod: null, paymentReference: '', notes: '', items: [newItem(1)], discountAmount: '', additionalCharges: '', additionalChargesLabel: '',
});

const money = (n: number) => (n ? n.toFixed(2) : '');
export const toDraft = (r: Receipt): ReceiptDraft => ({
  eventCustomerId: r.eventCustomerId, customerName: r.customerName, customerPhone: r.customerPhone, customerAddress: r.customerAddress,
  eventDate: r.eventDate ?? '', eventType: r.eventType, paymentDate: r.paymentDate, paymentMethod: r.paymentMethod,
  paymentReference: r.paymentReference, notes: r.notes, items: r.items.map((i, n) => ({ key: n + 1, description: i.description, amount: i.amount.toFixed(2) })),
  discountAmount: money(r.discountAmount), additionalCharges: money(r.additionalCharges), additionalChargesLabel: r.additionalChargesLabel,
});

/** Importes para la vista previa: lo incompleto cuenta 0. Nunca se guarda así. */
export function previewAmounts(d: ReceiptDraft) {
  const parts = {
    items: d.items.map(i => ({ description: i.description, amount: parseMoney(i.amount) ?? 0 })),
    discountAmount: parseMoney(d.discountAmount) ?? 0, additionalCharges: parseMoney(d.additionalCharges) ?? 0,
  };
  return { ...parts, ...receiptAmounts(parts) };
}

/** 13 dígitos o más, aun separados por espacios o guiones: puede ser un número de tarjeta. */
const looksLikeCard = (text: string) => /\d(?:[ -]*\d){12}/.test(text);
const optionalMoney = (text: string) => (text.trim() ? parseMoney(text) : 0);

/** El pago listo para guardar, o qué falta corregir. */
export function toReceiptInput(d: ReceiptDraft, quotationId: number | null): { input: ReceiptInput } | { problem: string } {
  if (!d.customerName.trim()) return { problem: 'Escribe el nombre del cliente.' };
  if (!d.paymentDate) return { problem: 'Elige la fecha en que recibiste el pago.' };
  if (d.paymentDate > todayISO()) return { problem: 'La fecha del pago no puede ser futura.' };
  if (!d.paymentMethod) return { problem: 'Elige la forma de pago.' };
  // Una clave de rastreo SPEI puede ser larga y solo de números: en transferencias se acepta completa.
  const paymentReference = d.paymentMethod === 'cash' ? '' : d.paymentReference.trim();
  if (d.paymentMethod !== 'transfer' && looksLikeCard(paymentReference)) {
    return { problem: 'No guardes el número de tarjeta. Escribe solo la autorización.' };
  }
  const items = [];
  for (const [i, item] of d.items.entries()) {
    const amount = parseMoney(item.amount);
    if (!item.description.trim()) return { problem: `Escribe la descripción del concepto ${i + 1}.` };
    if (!amount) return { problem: `Escribe un importe válido en el concepto ${i + 1}, por ejemplo 1,250.50.` };
    items.push({ description: item.description.trim(), amount });
  }
  const discountAmount = optionalMoney(d.discountAmount);
  if (discountAmount === null) return { problem: 'Escribe un descuento válido o déjalo vacío.' };
  const additionalCharges = optionalMoney(d.additionalCharges);
  if (additionalCharges === null) return { problem: 'Escribe un cargo adicional válido o déjalo vacío.' };
  if (additionalCharges > 0 && !d.additionalChargesLabel.trim()) return { problem: 'Escribe qué es el cargo adicional, por ejemplo Traslado.' };
  const { subtotal, total } = receiptAmounts({ items, discountAmount, additionalCharges });
  if (discountAmount > subtotal) return { problem: 'El descuento no puede ser mayor que el subtotal.' };
  if (total <= 0) return { problem: 'El total recibido debe ser mayor que cero.' };
  return {
    input: {
      eventCustomerId: d.eventCustomerId, quotationId, customerName: d.customerName.trim(), customerPhone: d.customerPhone.trim(),
      customerAddress: d.customerAddress.trim(), eventDate: d.eventDate || null, eventType: d.eventType.trim(), paymentDate: d.paymentDate,
      paymentMethod: d.paymentMethod, paymentReference, notes: d.notes.trim(), items, discountAmount, additionalCharges,
      additionalChargesLabel: additionalCharges > 0 ? d.additionalChargesLabel.trim() : '',
    },
  };
}
