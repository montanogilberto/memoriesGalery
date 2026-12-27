import { useEffect, useState } from 'react';

type PdfTools = typeof import('../documents/pdf');

/** Carga el generador de PDF solo en las pantallas que lo usan; null mientras llega. */
export function usePdfTools(): { pdf: PdfTools | null; pdfFailed: boolean } {
  const [pdf, setPdf] = useState<PdfTools | null>(null);
  const [pdfFailed, setPdfFailed] = useState(false);
  useEffect(() => {
    let active = true;
    import('../documents/pdf').then(
      tools => { if (active) setPdf(tools); },
      () => { if (active) setPdfFailed(true); },
    );
    return () => { active = false; };
  }, []);
  return { pdf, pdfFailed };
}
