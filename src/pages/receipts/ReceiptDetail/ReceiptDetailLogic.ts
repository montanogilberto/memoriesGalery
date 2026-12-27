import { useIonRouter } from '@ionic/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PossibleDuplicateError, RefusedError, StaleError, saveErrorText } from '../../../api/errors';
import { cancelReceipt, confirmReceipt, discardReceipt, getReceipt, issueReceipt } from '../../../api/receiptsApi';
import { useAuth } from '../../../contexts/AuthContext';
import { receiptMessage, receiptPages } from '../../../documents/receiptDocument';
import { useCopyText } from '../../../hooks/useCopyText';
import { usePdfFile } from '../../../hooks/usePdfFile';
import { usePdfTools } from '../../../hooks/usePdfTools';
import { useRemote } from '../../../hooks/useRemote';
import { setFlash } from '../../../utils/flash';
import { fmtDay, fmtMXN } from '../../../utils/format';
import { PAYMENT_METHODS } from '../../../utils/paymentMethod';
import { receiptActions, type ReceiptAction } from '../../../utils/receiptStatus';
import { notifyDataChanged } from '../../../utils/refreshBus';
import { canManage } from '../../../utils/session';
import { ACTION_COPY } from './actionCopy';

export function useReceiptDetail() {
  const id = Number(useParams().receiptId);
  const router = useIonRouter();
  const { user } = useAuth();
  const { pdf, pdfFailed } = usePdfTools();
  const { state, busy, load, showToast, toastProps } = useRemote(useCallback(() => getReceipt(id), [id]));
  const receipt = state.kind === 'ready' ? state.data : null;
  const [asking, setAsking] = useState<ReceiptAction | null>(null);
  const [reason, setReason] = useState('');
  /** Ya se avisó que hay un pago igual: confirmar otra vez lo acepta. */
  const [repeated, setRepeated] = useState(false);
  const [running, setRunning] = useState(false);
  // El estado cambia hasta el siguiente render; la referencia frena también dos toques seguidos.
  const inFlight = useRef(false);

  const ask = useCallback((action: ReceiptAction | null) => {
    setAsking(action);
    setReason('');
    setRepeated(false);
  }, []);
  // Si el pago cambió en otro lado, la pregunta abierta ya no corresponde a lo que se ve.
  useEffect(() => { ask(null); }, [ask, id, receipt?.status, receipt?.updatedAt]);

  const pages = useMemo(() => (receipt && pdf ? receiptPages(receipt, pdf.wrap) : null), [receipt, pdf]);
  // Sin folio no hay recibo que entregar: solo vista previa.
  const file = usePdfFile(pdf, receipt?.receiptNumber ? pages : null, receipt ? `Recibo ${receipt.receiptNumber ?? ''}` : '', showToast);
  const message = receipt ? receiptMessage(receipt) : '';
  const copy = useCopyText(showToast);

  const confirm = async () => {
    if (!asking || !receipt || inFlight.current) return;
    if (asking === 'cancel' && !reason.trim()) {
      showToast('Escribe el motivo de la cancelación.', 'warning');
      return;
    }
    inFlight.current = true;
    setRunning(true);
    try {
      if (asking === 'confirm') await confirmReceipt(id, receipt.updatedAt, repeated);
      if (asking === 'issue') await issueReceipt(id);
      if (asking === 'cancel') await cancelReceipt(id, reason.trim());
      if (asking === 'discard') {
        await discardReceipt(id);
        setFlash(ACTION_COPY.discard.done);
        notifyDataChanged();
        if (router.canGoBack()) router.goBack();
        else router.push('/receipts', 'back', 'replace');
        return;
      }
      showToast(ACTION_COPY[asking].done);
      ask(null);
      notifyDataChanged();
    } catch (err) {
      if (err instanceof PossibleDuplicateError) setRepeated(true);
      else showToast(saveErrorText(err), 'danger');
      // El rechazo puede ser porque ya cambió: se muestra cómo está ahora.
      if (err instanceof RefusedError || err instanceof StaleError) void load();
    } finally {
      inFlight.current = false;
      setRunning(false);
    }
  };

  return {
    id, state, busy, load, receipt, pages, pdfFailed, toastProps, canDownload: file.ready, download: file.download, canShare: file.canShare,
    share: () => file.share(message), copyMessage: () => copy(message), asking, ask, reason, setReason, confirm, running,
    actions: receipt ? receiptActions(receipt.status, canManage(user?.role)) : [],
    warning: repeated
      ? 'Ya hay un pago confirmado con el mismo importe, fecha y forma de pago. Confirma solo si de verdad son dos pagos.'
      : asking === 'confirm' && receipt
        ? `${fmtMXN(receipt.total)} · ${PAYMENT_METHODS[receipt.paymentMethod]} · ${fmtDay(receipt.paymentDate)}`
        : undefined,
  };
}

export type ReceiptDetailVM = ReturnType<typeof useReceiptDetail>;
