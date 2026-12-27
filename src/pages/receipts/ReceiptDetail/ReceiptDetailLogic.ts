import { useIonViewWillEnter } from '@ionic/react';
import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ModuleUnavailableError } from '../../../api/errors';
import { cancelReceipt, getReceipt, type Receipt } from '../../../api/receiptsApi';
import { receiptFolio, receiptPages } from '../../../documents/receiptDocument';
import { usePdfTools } from '../../../hooks/usePdfTools';
import { useToast } from '../../../hooks/useToast';
import { notifyDataChanged } from '../../../utils/refreshBus';

type State = { kind: 'loading' | 'unavailable' | 'missing' | 'error' } | { kind: 'ready'; receipt: Receipt };

export function useReceiptDetail() {
  const id = Number(useParams().receiptId);
  const { showToast, toastProps } = useToast();
  const { pdf, pdfFailed } = usePdfTools();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const receipt = state.kind === 'ready' ? state.receipt : null;

  const load = useCallback(async () => {
    setState(prev => (prev.kind === 'ready' ? prev : { kind: 'loading' }));
    try {
      const found = await getReceipt(id);
      setState(found ? { kind: 'ready', receipt: found } : { kind: 'missing' });
    } catch (err) {
      setState({ kind: err instanceof ModuleUnavailableError ? 'unavailable' : 'error' });
    }
  }, [id]);
  useIonViewWillEnter(() => { void load(); }, [load]);

  const pages = useMemo(() => (receipt && pdf ? receiptPages(receipt, pdf.wrap) : null), [receipt, pdf]);

  const file = useMemo(() => {
    if (!receipt || !pdf || !pages) return null;
    const name = `Recibo ${receiptFolio(receipt.receiptNumber)}`;
    return new File([pdf.toPdf(pages, name)], `${name.replace(' ', '-')}.pdf`, { type: 'application/pdf' });
  }, [receipt, pdf, pages]);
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

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: 'Recibo de pago · MEMORIES GALLERY' });
    } catch (err) {
      if ((err as DOMException).name !== 'AbortError') showToast('No se pudo compartir. Descarga el PDF.', 'danger');
    }
  };

  const cancel = async () => {
    setCancelling(true);
    try {
      setState({ kind: 'ready', receipt: await cancelReceipt(id) });
      notifyDataChanged();
      showToast('Recibo cancelado.');
    } catch {
      showToast('No se pudo cancelar el recibo. Intenta de nuevo.', 'danger');
    } finally {
      setCancelling(false);
    }
  };

  return {
    state, load, pages, pdfFailed, canShare, download, share, toastProps, cancelling,
    askCancel: () => setConfirming(true),
    confirmProps: {
      isOpen: confirming,
      message: '¿Cancelar este recibo? Conserva su número y no se puede deshacer.',
      color: 'warning',
      position: 'top' as const,
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Sí, cancelar', handler: () => { void cancel(); } },
      ],
      onDidDismiss: () => setConfirming(false),
    },
  };
}

export type ReceiptDetailVM = ReturnType<typeof useReceiptDetail>;
