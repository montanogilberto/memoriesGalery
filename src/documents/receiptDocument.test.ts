import { expect, it } from 'vitest';
import { parseMoney } from '../utils/format';
import { toPdf, wrap } from './pdf';
import { receiptPages, type ReceiptDocumentData } from './receiptDocument';
import { printable, type Shape } from './shapes';

const data = (items: number, over: Partial<ReceiptDocumentData> = {}): ReceiptDocumentData => ({
  receiptNumber: 2, receiptDate: '2026-11-09', customerName: 'Cliente Ejemplo', customerPhone: '', customerAddress: '',
  items: Array.from({ length: items }, (_, i) => ({ description: `Concepto ${i + 1}`, amount: 100 })),
  total: items * 100, status: 'issued', ...over,
});
const texts = (page: Shape[]) => page.flatMap(s => (s.kind === 'text' ? [s.text] : []));

it('prints date, folio and total on one page', () => {
  const pages = receiptPages(data(1), wrap);
  expect(pages).toHaveLength(1);
  expect(texts(pages[0])).toEqual(expect.arrayContaining(['09 de Noviembre de 2026', '002', '$100.00', 'Firma de recibido']));
});

it.each([1, 5, 8, 9, 10, 13, 14, 15, 16, 40])('keeps %i items complete, in order and inside the page', count => {
  const pages = receiptPages(data(count), wrap);
  const all = pages.flatMap(texts);
  expect(all.filter(t => t.startsWith('Concepto'))).toEqual(data(count).items.map(i => i.description));
  expect(all.filter(t => t === 'Firma de recibido')).toHaveLength(1);
  expect(texts(pages.at(-1)!)).toContain('Firma de recibido');
  for (const p of pages) {
    const signature = p.some(s => s.kind === 'text' && s.text === 'Firma de recibido');
    for (const s of p) if (s.kind === 'text' && s.text.startsWith('Concepto')) expect(s.y).toBeLessThan(signature ? 600 : 760);
  }
});

it('marks a cancelled receipt', () => {
  expect(texts(receiptPages(data(1, { status: 'cancelled' }), wrap)[0])).toContain('CANCELADO');
});

it('produces a PDF', async () => {
  const blob = toPdf(receiptPages(data(20), wrap), 'Recibo 002');
  expect((await blob.text()).slice(0, 5)).toBe('%PDF-');
});

it('keeps Spanish characters and drops what the PDF font cannot draw', () => {
  expect(printable('¡Año “niñez” 🌸!')).toBe('¡Año "niñez" !');
});

it.each([['2,650', 2650], ['$1,250.50', 1250.5], ['800', 800], ['', null], ['1,25', null], ['-5', null], ['1.234', null], ['abc', null]])(
  'reads the amount %s', (input, expected) => { expect(parseMoney(input as string)).toBe(expected); },
);
