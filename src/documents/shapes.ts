/** Primitivas de un documento Letter en puntos. Las dibujan igual la vista previa (SVG) y el PDF. */
export const PAGE = { width: 612, height: 792 };

export type Fill = string | { from: string; to: string };

export type Shape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r?: number; fill: Fill }
  | { kind: 'line'; x1: number; x2: number; y: number; color: string }
  | {
      kind: 'text'; x: number; y: number; text: string; size: number; color: string;
      bold?: boolean; italic?: boolean; align?: 'left' | 'center' | 'right';
    };

/** Parte un texto en renglones que caben en `width`. */
export type Wrap = (text: string, size: number, bold: boolean, width: number) => string[];

const TYPOGRAPHIC: Record<string, string> = { '“': '"', '”': '"', '‘': "'", '’': "'", '–': '-', '—': '-', '…': '...' };

/** Las fuentes estándar del PDF solo cubren Latin-1 (incluye ñ y acentos): lo demás se sustituye o se omite. */
export const printable = (text: string): string =>
  text.normalize('NFC').replace(/[^\n\x20-\x7e\xa1-\xff]/g, c => TYPOGRAPHIC[c] ?? (/\s/.test(c) ? ' ' : ''));
