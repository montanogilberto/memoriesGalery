import { expect, it } from 'vitest';
import { quotationAmounts } from '../utils/quotationMath';
import { toPdf, wrap } from './pdf';
import { quotationMessage, quotationPages, type QuotationDocumentData } from './quotationDocument';
import type { Shape } from './shapes';

const data = (over: Partial<QuotationDocumentData> = {}): QuotationDocumentData => {
  const d = {
    eventCustomerId: null, customerName: 'Cliente Ejemplo', customerPhone: '', customerWhatsapp: '', customerEmail: '', customerAddress: '',
    eventDate: '2026-12-05', eventType: 'Boda', eventLocation: '', notes: 'NOTA PRIVADA', validUntil: null,
    items: [
      { concept: 'Caminito Floral', description: 'Mesa de 24 personas', quantity: 1, unitPrice: 1500 },
      { concept: 'Tripié', description: '', quantity: 2, unitPrice: 400 },
    ],
    discountType: null, discountValue: null, additionalCharges: 0, additionalChargesLabel: '', depositPercent: 50, showItemPrices: true,
    termsText: 'Uno.\n\nSe requiere un anticipo del {anticipo}.',
    quotationNumber: 'COT-2026-0001', versionNumber: 1, isCurrent: true, status: 'sent' as const, quotationDate: '2026-10-21', ...over,
  };
  return { ...d, ...quotationAmounts(d) };
};
const texts = (page: Shape[]) => page.flatMap(s => (s.kind === 'text' ? [s.text] : []));
const print = (over: Partial<QuotationDocumentData> = {}) => quotationPages(data(over), wrap);

it('prints the quotation on one page, never the internal notes', () => {
  const pages = print();
  expect(pages).toHaveLength(1);
  const all = texts(pages[0]);
  expect(all).toEqual(expect.arrayContaining([
    'Fecha: 21 de Octubre de 2026', 'Número: COT-2026-0001', 'Boda · 05 de Diciembre de 2026', '$1,500.00', '$800.00', '$2,300.00 MXN',
    'Anticipo (50%)', '$1,150.00 MXN', 'Se requiere un anticipo del 50%.',
  ]));
  expect(all.join()).not.toMatch(/NOTA PRIVADA|BORRADOR|Subtotal|Descuento/);
});

it('hides item prices but keeps the total', () => {
  const all = texts(print({ showItemPrices: false })[0]);
  expect(all).not.toContain('$1,500.00');
  expect(all).toContain('$2,300.00 MXN');
});

it('explains discounts and charges', () => {
  expect(texts(print({ discountType: 'percent', discountValue: 10, additionalCharges: 200, additionalChargesLabel: 'Traslado' })[0]))
    .toEqual(expect.arrayContaining(['Subtotal', 'Descuento (10%)', '-$230.00', 'Traslado', '$2,270.00 MXN']));
});

it.each([
  [{ status: 'draft' as const }, 'BORRADOR'], [{ status: 'cancelled' as const }, 'CANCELADA'], [{ isCurrent: false }, 'VERSIÓN ANTERIOR'],
])('marks %o', (over, mark) => { expect(texts(print(over)[0])).toContain(mark); });

it.each([1, 7, 12, 13, 14, 15, 16, 17, 40, 100])('keeps %i items whole, in order and inside the page', count => {
  const items = Array.from({ length: count }, (_, i) => ({
    concept: `Concepto ${i + 1}`, description: `Inicio ${i + 1} con flor natural, montaje, traslado y personalización en vinil fin${i + 1}`, quantity: 1, unitPrice: 10,
  }));
  const pages = print({ items, termsText: Array.from({ length: 12 }, (_, i) => `Término ${i + 1}`).join('\n') });
  expect(pages.flatMap(texts).filter(t => t.startsWith('Concepto '))).toEqual(items.map(i => i.concept));
  for (const p of pages) {
    const all = texts(p).join(' ');
    for (const [, n] of all.matchAll(/Inicio (\d+) /g)) expect(all).toContain(`fin${n}`);
    for (const s of p) if (s.kind === 'text') expect(s.y).toBeLessThanOrEqual(768);
  }
  expect(pages.flatMap(texts).filter(t => t.startsWith('¡Gracias'))).toHaveLength(1);
});

it('splits only an item taller than a page', () => {
  const pages = print({ items: [{ concept: 'Alto', description: Array.from({ length: 120 }, (_, i) => `r${i}`).join('\n'), quantity: 1, unitPrice: 1 }] });
  expect(pages.flatMap(texts).filter(t => /^r\d+$/.test(t))).toHaveLength(120);
  for (const s of pages.flat()) if (s.kind === 'text') expect(s.y).toBeLessThanOrEqual(768);
});

it('produces a PDF and the message for the customer', async () => {
  expect((await toPdf(print(), 'x').text()).slice(0, 5)).toBe('%PDF-');
  expect(quotationMessage(data())).toContain('Total: $2,300.00 MXN.\nAnticipo para reservar: $1,150.00 MXN.');
});
