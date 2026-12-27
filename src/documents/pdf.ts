import { jsPDF } from 'jspdf';
import { PAGE, type Shape, type Wrap } from './shapes';

const measurer = new jsPDF({ unit: 'pt', format: 'letter' });

/** Mide con la misma fuente del PDF, para que la vista previa corte los renglones igual. */
export const wrap: Wrap = (text, size, bold, width) => {
  measurer.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size);
  return measurer.splitTextToSize(text, width) as string[];
};

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
const mix = (from: string, to: string, t: number): [number, number, number] =>
  [0, 1, 2].map(i => Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * t)) as [number, number, number];

function drawRect(doc: jsPDF, s: Extract<Shape, { kind: 'rect' }>): void {
  if (typeof s.fill === 'string') {
    doc.setFillColor(s.fill).roundedRect(s.x, s.y, s.w, s.h, s.r ?? 0, s.r ?? 0, 'F');
    return;
  }
  // jsPDF no tiene degradados simples: franjas finas recortadas a la forma.
  const steps = 128;
  doc.saveGraphicsState();
  doc.roundedRect(s.x, s.y, s.w, s.h, s.r ?? 0, s.r ?? 0, null).clip().discardPath();
  for (let i = 0; i < steps; i++) {
    const x = s.x + (s.w * i) / steps;
    // Cada franja llega al borde derecho: así no quedan líneas blancas entre ellas.
    doc.setFillColor(...mix(s.fill.from, s.fill.to, i / (steps - 1))).rect(x, s.y, s.x + s.w - x, s.h, 'F');
  }
  doc.restoreGraphicsState();
}

export function toPdf(pages: Shape[][], title: string): Blob {
  const doc = new jsPDF({ unit: 'pt', format: [PAGE.width, PAGE.height], compress: true });
  doc.setProperties({ title, author: 'MEMORIES GALLERY' });
  pages.forEach((shapes, i) => {
    if (i > 0) doc.addPage([PAGE.width, PAGE.height]);
    for (const s of shapes) {
      if (s.kind === 'rect') drawRect(doc, s);
      else if (s.kind === 'line') doc.setDrawColor(s.color).setLineWidth(0.75).line(s.x1, s.y, s.x2, s.y);
      else {
        doc.setFont('helvetica', s.italic ? 'italic' : s.bold ? 'bold' : 'normal').setFontSize(s.size).setTextColor(s.color);
        doc.text(s.text, s.x, s.y, { align: s.align ?? 'left' });
      }
    }
  });
  return doc.output('blob');
}
