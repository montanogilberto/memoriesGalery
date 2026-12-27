import type { Receipt } from '../api/receiptsApi';
import { fmtDocumentDate, fmtMXN } from '../utils/format';
import { PAGE, printable, type Shape, type Wrap } from './shapes';

/** Solo lo que se imprime: ni la forma de pago, ni la referencia, ni las notas. Sin folio es una vista previa. */
export type ReceiptDocumentData = Pick<
  Receipt, 'receiptNumber' | 'receiptDate' | 'customerName' | 'customerPhone' | 'customerAddress' | 'items' | 'subtotal' | 'discountAmount'
  | 'additionalCharges' | 'additionalChargesLabel' | 'total' | 'status' | 'quotationNumber' | 'balance'
>;

/** Los mismos colores que la cotización. Sustituyen al rosa de docs/especificacion.md. */
const COLOR = {
  green: '#2d5c3f',
  ink: '#2b302d',
  muted: '#666666',
  panel: '#f4f6f5',
  rule: '#d0d0d0',
  cancelled: '#b91c1c',
};
const LEFT = 72;
const RIGHT = 549;
const COL_CURRENCY = 412;
const LINE = 12;
/** Desde aquí va la firma y la despedida; el contenido nunca lo invade. */
const FOOTER_TOP = 600;
const BODY_BOTTOM = 752;
const ROW = 16;
const MARKS = { draft: 'SIN CONFIRMAR', confirmed: 'SIN EMITIR', issued: '', cancelled: 'CANCELADO' };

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
    page = [{ kind: 'rect', x: 0, y: 0, w: PAGE.width, h: 15, fill: COLOR.green }];
    pages.push(page);
    y = 48;
  };

  const tableHeader = () => {
    page.push({ kind: 'rect', x: LEFT, y, w: RIGHT - LEFT, h: 27, r: 5, fill: COLOR.green });
    text(LEFT + 10, y + 17.5, 'DESCRIPCIÓN', 10, '#ffffff', { bold: true });
    text(COL_CURRENCY, y + 17.5, 'MONEDA', 10, '#ffffff', { bold: true, align: 'center' });
    text(RIGHT - 12, y + 17.5, 'TOTAL', 10, '#ffffff', { bold: true, align: 'right' });
    y += 27;
  };

  newPage();
  text(LEFT - 3, 86, 'MEMORIES', 19, COLOR.green, { bold: true });
  text(LEFT - 3, 107, 'GALLERY', 19, COLOR.green, { bold: true });
  text(RIGHT - 7, 78, 'RECIBO DE PAGO', 28, COLOR.green, { bold: true, align: 'right' });
  text(412, 117, 'Fecha:', 10, COLOR.ink, { align: 'right' });
  text(RIGHT - 7, 117, data.receiptDate ? fmtDocumentDate(data.receiptDate) : 'Al emitir', 9.5, COLOR.ink, { bold: true, align: 'right' });
  text(412, 134, 'Número:', 10, COLOR.ink, { align: 'right' });
  text(
    RIGHT - 7, 134, data.receiptNumber ?? 'Al emitir', 9.5, COLOR.ink,
    { bold: true, align: 'right' },
  );
  if (MARKS[data.status]) text(LEFT - 3, 138, MARKS[data.status], 16, COLOR.cancelled, { bold: true });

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
  const amounts: [string[], string][] = [
    [['Sub-total'], fmtMXN(data.subtotal)],
    ...(data.discountAmount > 0 ? [[['Descuento'], `-${fmtMXN(data.discountAmount)}`] as [string[], string]] : []),
    ...(data.additionalCharges > 0
      ? [[wrap(printable(data.additionalChargesLabel.trim() || 'Cargos adicionales'), 10, false, 95), fmtMXN(data.additionalCharges)] as [string[], string]]
      : []),
  ];
  const account: [string, number][] = data.balance ? [
    ['Total de la cotización', data.balance.quotationTotal], ['Pagos anteriores', data.balance.previousPaid],
    ['Este pago', data.balance.currentPayment], ['Total recibido', data.balance.cumulativePaid], ['Saldo restante', data.balance.remainingBalance],
  ] : [];
  const amountsHeight = 4 + amounts.reduce((sum, [lines]) => sum + ROW + (lines.length - 1) * LINE, 0);
  const totalsHeight = Math.max(amountsHeight + 57, account.length ? 30 + account.length * ROW : 0);
  if (y + totalsHeight > FOOTER_TOP) newPage();
  if (account.length) {
    text(LEFT, y + 20, `COTIZACIÓN ${data.quotationNumber ?? ''}`, 8.5, COLOR.muted, { bold: true });
    account.forEach(([label, value], i) => {
      const bold = i === account.length - 1;
      text(LEFT, y + 38 + i * ROW, label, 9.5, bold ? COLOR.ink : COLOR.muted, { bold });
      text(320, y + 38 + i * ROW, fmtMXN(value), 9.5, COLOR.ink, { bold, align: 'right' });
    });
  }
  let rowY = y + 20;
  for (const [lines, value] of amounts) {
    lines.forEach((l, n) => text(360, rowY + n * LINE, l, 10, COLOR.muted));
    text(RIGHT - 12, rowY, value, 10, COLOR.ink, { bold: true, align: 'right' });
    rowY += ROW + (lines.length - 1) * LINE;
  }
  page.push({ kind: 'rect', x: 348, y: y + amountsHeight + 13, w: RIGHT - 348, h: 34, r: 5, fill: COLOR.green });
  text(360, y + amountsHeight + 35.5, 'TOTAL', 14, '#ffffff', { bold: true });
  text(RIGHT - 12, y + amountsHeight + 35.5, fmtMXN(data.total), 15, '#ffffff', { bold: true, align: 'right' });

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

/** Mensaje para acompañar el PDF de un recibo emitido. */
export const receiptMessage = (r: Pick<Receipt, 'customerName' | 'receiptNumber' | 'total'>): string => [
  `Hola, ${r.customerName}.`,
  'Te compartimos tu recibo de pago de MEMORIES GALLERY.',
  `Recibo: ${r.receiptNumber}.`,
  `Cantidad recibida: ${fmtMXN(r.total)} MXN.`,
  '¡Agradecemos tu confianza!',
].join('\n');
