import type { Quotation, QuotationInput } from '../../../api/quotationsApi';
import { parseMoney } from '../../../utils/format';
import { toCustomerInput } from '../../customers/CustomerForm/customerDraft';

export interface DraftItem { key: number; concept: string; description: string; quantity: string; unitPrice: string }

/** Lo que se está escribiendo: importes como texto hasta validarlos. */
export type QuotationDraft = Omit<
  QuotationInput, 'items' | 'eventDate' | 'validUntil' | 'discountType' | 'discountValue' | 'additionalCharges' | 'depositPercent'
> & {
  eventDate: string; validUntil: string;
  discountType: 'none' | 'amount' | 'percent';
  discountValue: string; additionalCharges: string; depositPercent: string;
  items: DraftItem[];
};

const DEFAULT_TERMS = [
  'Los precios incluyen la preparación, montaje y arreglos descritos.',
  'Para reservar la fecha se requiere un anticipo del {anticipo}.',
  'Los datos personalizados para el vinil deberán ser confirmados con anticipación.',
].join('\n');

export const newItem = (key: number): DraftItem => ({ key, concept: '', description: '', quantity: '1', unitPrice: '' });

export const emptyDraft = (): QuotationDraft => ({
  eventCustomerId: null, customerName: '', customerPhone: '', customerWhatsapp: '', customerEmail: '', customerAddress: '',
  eventDate: '', eventType: '', eventLocation: '', notes: '', validUntil: '', items: [newItem(1)],
  discountType: 'none', discountValue: '', additionalCharges: '', additionalChargesLabel: '', depositPercent: '50',
  showItemPrices: true, termsText: DEFAULT_TERMS,
});

export const toDraft = (q: Quotation): QuotationDraft => ({
  eventCustomerId: q.eventCustomerId, customerName: q.customerName, customerPhone: q.customerPhone, customerWhatsapp: q.customerWhatsapp,
  customerEmail: q.customerEmail, customerAddress: q.customerAddress, eventDate: q.eventDate ?? '', eventType: q.eventType,
  eventLocation: q.eventLocation, notes: q.notes, validUntil: q.validUntil ?? '',
  items: q.items.map((i, n) => ({
    key: n + 1, concept: i.concept, description: i.description, quantity: String(i.quantity), unitPrice: i.unitPrice.toFixed(2),
  })),
  discountType: q.discountType ?? 'none', discountValue: q.discountValue === null ? '' : String(q.discountValue),
  additionalCharges: q.additionalCharges ? q.additionalCharges.toFixed(2) : '', additionalChargesLabel: q.additionalChargesLabel,
  depositPercent: String(q.depositPercent), showItemPrices: q.showItemPrices, termsText: q.termsText,
});

/** "2" o "1.5"; null si no es una cantidad mayor que cero con máximo 2 decimales. */
export const parseQuantity = (text: string): number | null =>
  (/^\d{1,5}(\.\d{1,2})?$/.test(text.trim()) && Number(text) > 0 ? Number(text) : null);

export const parsePercent = (text: string): number | null =>
  (/^\d{1,3}(\.\d{1,2})?$/.test(text.trim()) && Number(text) <= 100 ? Number(text) : null);

const discountNumber = (d: QuotationDraft): number | null =>
  (d.discountType === 'percent' ? parsePercent(d.discountValue) : d.discountType === 'amount' ? parseMoney(d.discountValue) : null);

/** Para la vista previa: lo incompleto cuenta 0. Nunca se guarda así. */
export function previewInput(d: QuotationDraft): QuotationInput {
  return {
    ...d, eventDate: d.eventDate || null, validUntil: d.validUntil || null,
    items: d.items.map(i => ({
      concept: i.concept, description: i.description, quantity: parseQuantity(i.quantity) ?? 0, unitPrice: parseMoney(i.unitPrice) ?? 0,
    })),
    discountType: d.discountType === 'none' ? null : d.discountType, discountValue: discountNumber(d),
    additionalCharges: parseMoney(d.additionalCharges) ?? 0, depositPercent: parsePercent(d.depositPercent) ?? 0,
  };
}

/** La cotización lista para guardar, o qué falta corregir. `subtotal` es el de la vista previa. */
export function toQuotationInput(d: QuotationDraft, subtotal: number): { input: QuotationInput } | { problem: string } {
  const customer = toCustomerInput({
    name: d.customerName, phone: d.customerPhone, whatsapp: d.customerWhatsapp, email: d.customerEmail, address: d.customerAddress, notes: '',
  });
  if ('problem' in customer) return customer;
  for (const [n, item] of d.items.entries()) {
    if (!item.concept.trim()) return { problem: `Escribe el nombre del concepto ${n + 1}.` };
    if (parseQuantity(item.quantity) === null) return { problem: `Escribe una cantidad válida en el concepto ${n + 1}.` };
    if (parseMoney(item.unitPrice) === null) return { problem: `Escribe el precio del concepto ${n + 1}, por ejemplo 1,250.50.` };
  }
  if (d.discountType !== 'none') {
    const value = discountNumber(d);
    if (value === null) return { problem: d.discountType === 'percent' ? 'Escribe un descuento entre 0 y 100%.' : 'Escribe un descuento válido.' };
    if (d.discountType === 'amount' && value > subtotal) return { problem: 'El descuento no puede ser mayor que el subtotal.' };
  }
  const charges = d.additionalCharges.trim() ? parseMoney(d.additionalCharges) : 0;
  if (charges === null) return { problem: 'Escribe un cargo adicional válido o déjalo vacío.' };
  if (charges > 0 && !d.additionalChargesLabel.trim()) return { problem: 'Escribe qué es el cargo adicional, por ejemplo Traslado.' };
  if (parsePercent(d.depositPercent) === null) return { problem: 'Escribe un anticipo entre 0 y 100%.' };
  const { input: c } = customer;
  const preview = previewInput(d);
  return {
    input: {
      ...preview, customerName: c.name, customerPhone: c.phone, customerWhatsapp: c.whatsapp, customerEmail: c.email, customerAddress: c.address,
      eventType: d.eventType.trim(), eventLocation: d.eventLocation.trim(), notes: d.notes.trim(), termsText: d.termsText.trim(),
      items: preview.items.map(i => ({ ...i, concept: i.concept.trim(), description: i.description.trim() })),
      additionalChargesLabel: charges > 0 ? d.additionalChargesLabel.trim() : '',
    },
  };
}
