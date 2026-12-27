import type { ReceiptInput } from '../../../api/receiptsApi';
import { parseMoney } from '../../../utils/format';

export interface DraftItem { key: number; description: string; amount: string }

export interface ReceiptDraft {
  receiptDate: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: DraftItem[];
}

/** Suma en centavos; los importes incompletos cuentan 0 solo en la vista previa. */
export const draftTotal = (items: DraftItem[]): number =>
  items.reduce((sum, i) => sum + Math.round((parseMoney(i.amount) ?? 0) * 100), 0) / 100;

/** El recibo listo para guardar, o qué falta corregir. */
export function toReceiptInput(d: ReceiptDraft): { input: ReceiptInput } | { problem: string } {
  if (!d.customerName.trim()) return { problem: 'Escribe el nombre del cliente.' };
  if (!d.receiptDate) return { problem: 'Elige la fecha del recibo.' };
  const items = [];
  for (const [i, item] of d.items.entries()) {
    const amount = parseMoney(item.amount);
    if (!item.description.trim()) return { problem: `Escribe la descripción del concepto ${i + 1}.` };
    if (!amount) return { problem: `Escribe un importe válido en el concepto ${i + 1}, por ejemplo 1,250.50.` };
    items.push({ description: item.description.trim(), amount });
  }
  return {
    input: {
      receiptDate: d.receiptDate, customerName: d.customerName.trim(), customerPhone: d.customerPhone.trim(),
      customerAddress: d.customerAddress.trim(), items,
    },
  };
}
