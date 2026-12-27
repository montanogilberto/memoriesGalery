import { useMemo } from 'react';
import type { Shape } from '../documents/shapes';

type PdfTools = typeof import('../documents/pdf');
type ShowToast = (message: string, color?: 'success' | 'warning' | 'danger') => void;

/** El PDF de un documento ya acomodado en páginas, para descargarlo o compartir el archivo. */
export function usePdfFile(pdf: PdfTools | null, pages: Shape[][] | null, title: string, showToast: ShowToast) {
  const file = useMemo(() => (
    pdf && pages ? new File([pdf.toPdf(pages, title)], `${title.replaceAll(' ', '-')}.pdf`, { type: 'application/pdf' }) : null
  ), [pdf, pages, title]);
  const canShare = file !== null && !!navigator.canShare?.({ files: [file] });

  const download = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  /** Abre el menú del dispositivo (WhatsApp, correo…) con el archivo y, si se da, el mensaje. */
  const share = async (text?: string) => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: `${title} · MEMORIES GALLERY`, text });
    } catch (err) {
      if ((err as DOMException).name !== 'AbortError') showToast('No se pudo compartir. Descarga el PDF.', 'danger');
    }
  };

  return { ready: file !== null, canShare, download, share };
}
