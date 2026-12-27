import type { ReceiptInput, ReceiptStatus } from '../api/receiptsApi';
import { fmtDocumentDate, fmtMXN } from '../utils/format';
import { PAGE, printable, type Shape, type Wrap } from './shapes';

export interface ReceiptDocumentData extends ReceiptInput {
  /** null = vista previa de un recibo que aún no tiene folio. */
  receiptNumber: number | null;
  total: number;
  status: ReceiptStatus;
}

const COLOR = {
  gradient: { from: '#f6aaab', to: '#8c4f73' },
  accent: '#8c4f73',
  ink: '#111111',
  muted: '#5f5f5f',
  panel: '#f0f0f0',
  rule: '#d0d0d0',
  total: '#222222',
  cancelled: '#b91c1c',
};
const LEFT = 72;
const RIGHT = 549;
const COL_CURRENCY = 412;
const LINE = 12;
/** Desde aquí va la firma y la despedida; el contenido nunca lo invade. */
const FOOTER_TOP = 600;
const BODY_BOTTOM = 752;
const TOTALS_HEIGHT = 84;

export const receiptFolio = (n: number): string => String(n).padStart(3, '0');

/** Acomoda el recibo en una o más páginas. Un concepto nunca se parte entre páginas. */
export function receiptPages(data: ReceiptDocumentData, wrap: Wrap): Shape[][] {
  const pages: Shape[][] = [];
  let page: Shape[] = [];
  let y = 0;

  const text = (
    x: number, atY: number, value: string, size: number, color: string,
    opts: { bold?: boolean; align?: 'left' | 'center' | 'right' } = {},
  ) => page.push({ kind: 'text', x, y: atY, text: printable(value), size, color, ...opts });

  const newPage = () => {
    page = [{ kind: 'rect', x: 0, y: 0, w: PAGE.width, h: 15, fill: COLOR.gradient }];
    pages.push(page);
    y = 48;
  };

  const tableHeader = () => {
    page.push({ kind: 'rect', x: LEFT, y, w: RIGHT - LEFT, h: 27, r: 5, fill: COLOR.gradient });
    text(LEFT + 10, y + 17.5, 'DESCRIPCIÓN', 10, '#ffffff', { bold: true });
    text(COL_CURRENCY, y + 17.5, 'MONEDA', 10, '#ffffff', { bold: true, align: 'center' });
    text(RIGHT - 12, y + 17.5, 'TOTAL', 10, '#ffffff', { bold: true, align: 'right' });
    y += 27;
  };

  newPage();
  text(LEFT - 3, 86, 'MEMORIES', 19, COLOR.accent, { bold: true });
  text(LEFT - 3, 107, 'GALLERY', 19, COLOR.accent, { bold: true });
  text(RIGHT - 7, 78, 'RECIBO DE PAGO', 28, COLOR.ink, { bold: true, align: 'right' });
  text(412, 117, 'Fecha:', 10, COLOR.ink, { align: 'right' });
  text(RIGHT - 7, 117, fmtDocumentDate(data.receiptDate), 9.5, COLOR.ink, { bold: true, align: 'right' });
  text(412, 134, 'Número:', 10, COLOR.ink, { align: 'right' });
  text(
    RIGHT - 7, 134, data.receiptNumber === null ? 'Al guardar' : receiptFolio(data.receiptNumber), 9.5, COLOR.ink,
    { bold: true, align: 'right' },
  );
  if (data.status === 'cancelled') text(LEFT - 3, 138, 'CANCELADO', 16, COLOR.cancelled, { bold: true });

  const columns: [number, number, string, string][] = [
    [84, 128, 'NOMBRE:', data.customerName],
    [220, 116, 'TELÉFONO:', data.customerPhone],
    [346, 200, 'DIRECCIÓN:', data.customerAddress],
  ];
  const wrapped = columns.map(([, width, , value]) => wrap(printable(value.trim() || '-'), 9.5, false, width));
  const panelHeight = 58 + Math.max(...wrapped.map(l => l.length)) * LINE;
  page.push({ kind: 'rect', x: LEFT - 3, y: 152, w: 487, h: panelHeight, r: 8, fill: COLOR.panel });
  text(84, 171, 'INFORMACIÓN DEL CLIENTE', 9.5, COLOR.muted, { bold: true });
  columns.forEach(([x, , label], i) => {
    text(x, 191, label, 8.5, COLOR.muted, { bold: true });
    wrapped[i].forEach((l, n) => text(x, 206 + n * LINE, l, 9.5, COLOR.ink));
  });

  y = 152 + panelHeight + 7;
  tableHeader();
  for (const item of data.items) {
    const lines = wrap(printable(item.description.trim() || '-'), 10, false, 280);
    const height = 24 + lines.length * LINE;
    if (y + height > BODY_BOTTOM) {
      newPage();
      tableHeader();
    }
    lines.forEach((l, n) => text(LEFT + 11, y + 23 + n * LINE, l, 10, COLOR.ink));
    text(COL_CURRENCY, y + 23, 'MXN', 9.5, COLOR.muted, { align: 'center' });
    text(RIGHT - 12, y + 23, fmtMXN(item.amount), 10, COLOR.ink, { align: 'right' });
    y += height;
    page.push({ kind: 'line', x1: LEFT, x2: RIGHT, y, color: COLOR.rule });
  }

  // Totales, firma y despedida van juntos en la última página.
  if (y + TOTALS_HEIGHT > FOOTER_TOP) newPage();
  text(COL_CURRENCY, y + 20, 'Sub-total', 10, COLOR.muted, { align: 'center' });
  text(RIGHT - 12, y + 20, fmtMXN(data.total), 10, COLOR.ink, { bold: true, align: 'right' });
  page.push({ kind: 'rect', x: 348, y: y + 43, w: RIGHT - 348, h: 34, r: 5, fill: COLOR.total });
  text(360, y + 65.5, 'TOTAL', 14, '#ffffff', { bold: true });
  text(RIGHT - 12, y + 65.5, fmtMXN(data.total), 15, '#ffffff', { bold: true, align: 'right' });

  page.push({ kind: 'line', x1: 79, x2: 539, y: 623, color: COLOR.rule });
  text(306, 641, 'Firma de recibido', 9.5, COLOR.ink, { bold: true, align: 'center' });
  text(306, 718, '¡Agradecemos su confianza!', 11.5, COLOR.ink, { bold: true, align: 'center' });
  text(306, 733, 'Documento no válido como factura', 7.5, COLOR.muted, { align: 'center' });

  if (pages.length > 1) {
    pages.forEach((p, i) => p.push({
      kind: 'text', x: RIGHT, y: 774, text: `Página ${i + 1} de ${pages.length}`, size: 8, color: COLOR.muted, align: 'right',
    }));
  }
  return pages;
}
