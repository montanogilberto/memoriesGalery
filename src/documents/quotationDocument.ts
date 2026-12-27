import type { QuotationInput, QuotationStatus } from '../api/quotationsApi';
import { fmtDocumentDate, fmtMXN } from '../utils/format';
import { fmtPercent, lineTotal, type QuotationAmounts } from '../utils/quotationMath';
import { printable, type Shape, type Wrap } from './shapes';

export interface QuotationDocumentData extends QuotationInput, QuotationAmounts {
  /** null = vista previa de una cotización que aún no tiene folio. */
  quotationNumber: string | null;
  versionNumber: number;
  isCurrent: boolean;
  status: QuotationStatus;
  quotationDate: string;
}

/** Colores y proporciones del PDF de referencia (cotización verde). */
const COLOR = { green: '#2d5c3f', ink: '#2b302d', muted: '#666666', panel: '#f4f6f5', warning: '#b45309', cancelled: '#b91c1c' };
const LEFT = 65;
const RIGHT = 547;
const LINE = 13;
const BODY_BOTTOM = 740;
/** Renglones que caben en una página; solo un concepto más alto que esto se divide. */
const MAX_ROW_LINES = 44;

type Align = 'left' | 'center' | 'right';
interface Column { x: number; width: number; label: string; align?: Align; bold?: boolean }

const PRICED: Column[] = [
  { x: 72, width: 102, label: 'Concepto', bold: true },
  { x: 182, width: 176, label: 'Descripción de Servicios / Productos' },
  { x: 392, width: 30, label: 'Cant.', align: 'right' },
  { x: 466, width: 70, label: 'Precio', align: 'right' },
  { x: 540, width: 70, label: 'Importe', align: 'right' },
];
const UNPRICED: Column[] = [
  { x: 72, width: 118, label: 'Concepto', bold: true },
  { x: 202, width: 280, label: 'Descripción de Servicios / Productos' },
  { x: 540, width: 40, label: 'Cant.', align: 'right' },
];

function stamp(d: QuotationDocumentData): [string, string] | null {
  if (d.status === 'cancelled') return ['CANCELADA', COLOR.cancelled];
  if (d.status === 'draft') return ['BORRADOR', COLOR.warning];
  return d.isCurrent ? null : ['VERSIÓN ANTERIOR', COLOR.warning];
}

/** Acomoda la cotización en una o más páginas. Un concepto no se parte entre páginas. */
export function quotationPages(data: QuotationDocumentData, wrap: Wrap): Shape[][] {
  const pages: Shape[][] = [];
  let page: Shape[] = [];
  let y = 0;

  const text = (
    x: number, atY: number, value: string, size: number, color: string,
    opts: { bold?: boolean; italic?: boolean; align?: Align } = {},
  ) => page.push({ kind: 'text', x, y: atY, text: printable(value), size, color, ...opts });
  const rect = (x: number, atY: number, w: number, h: number, fill: string) => page.push({ kind: 'rect', x, y: atY, w, h, fill });
  const newPage = () => { page = []; pages.push(page); y = 56; };
  /** Garantiza espacio para un bloque que no debe partirse. */
  const need = (height: number) => { if (y + height > BODY_BOTTOM) newPage(); };

  // Encabezado
  newPage();
  text(70, 75, 'MEMORIES', 19, COLOR.green, { bold: true });
  text(70, 99, 'GALLERY', 19, COLOR.green, { bold: true });
  text(541, 76, 'COTIZACIÓN', 20, COLOR.green, { bold: true, align: 'right' });
  text(541, 94, `Fecha: ${fmtDocumentDate(data.quotationDate)}`, 10, COLOR.muted, { align: 'right' });
  const version = data.versionNumber > 1 ? ` · v${data.versionNumber}` : '';
  text(541, 108, `Número: ${data.quotationNumber ?? 'Al guardar'}${version}`, 10, COLOR.muted, { align: 'right' });
  if (data.validUntil) text(541, 122, `Vigente hasta: ${fmtDocumentDate(data.validUntil)}`, 10, COLOR.muted, { align: 'right' });
  const mark = stamp(data);
  if (mark) text(70, 122, mark[0], 13, mark[1], { bold: true });

  // Cliente y evento
  const event = [data.eventType.trim(), data.eventDate && fmtDocumentDate(data.eventDate), data.eventLocation.trim()].filter(Boolean).join(' · ');
  const contact = [...new Set([data.customerPhone.trim(), data.customerWhatsapp.trim()])].filter(Boolean).join(' / ');
  const panel = [['Cliente:', data.customerName.trim() || '-'], ['Teléfono:', contact], ['Evento:', event]]
    .filter(([, value]) => value)
    .map(([label, value]) => ({ label, lines: wrap(printable(value), 10.5, false, 390) }));
  const panelHeight = 18 + panel.reduce((n, p) => n + p.lines.length, 0) * 15;
  rect(LEFT, 140, RIGHT - LEFT, panelHeight, COLOR.panel);
  y = 158;
  for (const { label, lines } of panel) {
    text(75, y, label, 10.5, COLOR.green, { bold: true });
    lines.forEach((l, n) => text(135, y + n * 15, l, 10.5, COLOR.ink));
    y += lines.length * 15;
  }

  // Conceptos
  const columns = data.showItemPrices ? PRICED : UNPRICED;
  const tableHeader = () => {
    rect(LEFT, y, RIGHT - LEFT, 26, COLOR.green);
    columns.forEach(c => text(c.x, y + 17, c.label, 9, '#ffffff', { bold: true, align: c.align }));
    y += 26;
  };
  y = 140 + panelHeight + 24;
  tableHeader();
  data.items.forEach((item, index) => {
    const values = [
      item.concept.trim() || '-', item.description.trim(), String(item.quantity),
      ...(data.showItemPrices ? [fmtMXN(item.unitPrice), fmtMXN(lineTotal(item))] : []),
    ];
    const cells = values.map((v, i) => wrap(printable(v), 9.5, !!columns[i].bold, columns[i].width));
    const rows = Math.max(...cells.map(c => c.length));
    for (let from = 0; from < rows; from += MAX_ROW_LINES) {
      const lines = Math.min(MAX_ROW_LINES, rows - from);
      const height = 16 + lines * LINE;
      if (y + height > BODY_BOTTOM) {
        newPage();
        tableHeader();
      }
      if (index % 2) rect(LEFT, y, RIGHT - LEFT, height, COLOR.panel);
      cells.forEach((cell, i) => cell.slice(from, from + lines).forEach((l, n) =>
        text(columns[i].x, y + 17 + n * LINE, l, 9.5, COLOR.ink, { bold: columns[i].bold, align: columns[i].align })));
      y += height;
    }
  });

  // Resumen: va completo en una sola página
  const breakdown: [string, string][] = [];
  if (data.discountAmount > 0) {
    const percent = data.discountType === 'percent' && data.discountValue !== null ? ` (${fmtPercent(data.discountValue)})` : '';
    breakdown.push([`Descuento${percent}`, `-${fmtMXN(data.discountAmount)}`]);
  }
  if (data.additionalCharges > 0) breakdown.push([data.additionalChargesLabel.trim() || 'Cargos adicionales', fmtMXN(data.additionalCharges)]);
  if (breakdown.length) breakdown.unshift(['Subtotal', fmtMXN(data.subtotal)]);
  const deposit: [string, string][] = data.depositPercent > 0
    ? [[`Anticipo (${fmtPercent(data.depositPercent)})`, `${fmtMXN(data.depositAmount)} MXN`], ['Saldo restante', `${fmtMXN(data.remainingBalance)} MXN`]]
    : [];
  const summaryRow = ([label, value]: [string, string]) => {
    const lines = wrap(printable(label), 10, false, 260);
    lines.forEach((l, n) => text(396, y + n * LINE, l, 10, COLOR.muted, { align: 'right' }));
    text(540, y, value, 10, COLOR.ink, { align: 'right' });
    y += 3 + lines.length * LINE;
  };
  need(24 + breakdown.length * 29 + 44 + deposit.length * 16);
  y += 24;
  breakdown.forEach(summaryRow);
  rect(274, y - 6, 129, 32, COLOR.panel);
  rect(403, y - 6, RIGHT - 403, 32, COLOR.green);
  text(396, y + 14.5, 'TOTAL:', 13, COLOR.green, { bold: true, align: 'right' });
  text(475, y + 14.5, `${fmtMXN(data.total)} MXN`, 13, '#ffffff', { bold: true, align: 'center' });
  y += 44;
  deposit.forEach(summaryRow);

  // Términos y despedida
  const terms = data.termsText.split('\n').map(t => t.trim()).filter(Boolean)
    .map(t => wrap(printable(t.replaceAll('{anticipo}', fmtPercent(data.depositPercent))), 9.5, false, 455));
  if (terms.length) {
    need(48 + Math.min(terms[0].length, 4) * LINE);
    y += 26;
    text(58, y, 'Términos y Condiciones', 11, COLOR.green, { bold: true });
    y += 22;
    for (const lines of terms) {
      lines.forEach((l, n) => {
        need(LINE);
        if (n === 0) rect(58, y - 5, 3.5, 3.5, COLOR.ink);
        text(75, y, l, 9.5, COLOR.muted);
        y += LINE;
      });
      y += 2;
    }
  }
  need(34);
  text(306, y + 26, '¡Gracias por confiar en MEMORIES GALLERY para tu evento!', 10.5, COLOR.green, { italic: true, align: 'center' });

  if (pages.length > 1) {
    pages.forEach((p, i) => p.push({
      kind: 'text', x: RIGHT, y: 768, text: `Página ${i + 1} de ${pages.length}`, size: 8, color: COLOR.muted, align: 'right',
    }));
  }
  return pages;
}

/** Mensaje para WhatsApp o correo; el PDF se comparte aparte como archivo. */
export const quotationMessage = (q: Pick<QuotationDocumentData, 'customerName' | 'total' | 'depositAmount'>): string => [
  `Hola, ${q.customerName}.`,
  'Te compartimos la cotización de MEMORIES GALLERY para tu evento.',
  `Total: ${fmtMXN(q.total)} MXN.`,
  ...(q.depositAmount > 0 ? [`Anticipo para reservar: ${fmtMXN(q.depositAmount)} MXN.`] : []),
  'Adjuntamos tu cotización con el detalle de los servicios.',
  '¡Gracias por confiar en nosotros!',
].join('\n');
