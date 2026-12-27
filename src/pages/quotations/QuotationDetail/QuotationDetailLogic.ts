import { useIonRouter } from '@ionic/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { RefusedError, StaleError, saveErrorText } from '../../../api/errors';
import {
  changeQuotationStatus, createQuotationVersion, duplicateQuotation, getQuotation, type StatusAction,
} from '../../../api/quotationsApi';
import { useAuth } from '../../../contexts/AuthContext';
import { quotationMessage, quotationPages } from '../../../documents/quotationDocument';
import { useCopyText } from '../../../hooks/useCopyText';
import { usePdfFile } from '../../../hooks/usePdfFile';
import { usePdfTools } from '../../../hooks/usePdfTools';
import { useRemote } from '../../../hooks/useRemote';
import { setFlash } from '../../../utils/flash';
import { canReceivePayments } from '../../../utils/receiptStatus';
import { canCreateVersion, statusActions } from '../../../utils/quotationStatus';
import { notifyDataChanged } from '../../../utils/refreshBus';
import { newRequestId } from '../../../utils/requestId';
import { canManage } from '../../../utils/session';
import { ACTION_COPY } from './statusCopy';

export function useQuotationDetail() {
  const id = Number(useParams().quotationId);
  const router = useIonRouter();
  const { user } = useAuth();
  const { pdf, pdfFailed } = usePdfTools();
  const { state, busy, load, showToast, toastProps } = useRemote(useCallback(() => getQuotation(id), [id]));
  const quotation = state.kind === 'ready' ? state.data : null;
  const [asking, setAsking] = useState<StatusAction | null>(null);
  const [reason, setReason] = useState('');
  const [running, setRunning] = useState<StatusAction | 'version' | 'duplicate' | null>(null);
  const requestId = useRef(newRequestId());
  // El estado cambia hasta el siguiente render; la referencia frena también dos toques seguidos.
  const inFlight = useRef(false);
  useEffect(() => { setAsking(null); setReason(''); }, [id]);

  const pages = useMemo(() => (quotation && pdf ? quotationPages(quotation, pdf.wrap) : null), [quotation, pdf]);
  const version = quotation && quotation.versionNumber > 1 ? ` v${quotation.versionNumber}` : '';
  const file = usePdfFile(pdf, pages, quotation ? `Cotización ${quotation.quotationNumber}${version}` : '', showToast);
  const message = quotation ? quotationMessage(quotation) : '';

  const copy = useCopyText(showToast);

  const ask = (action: StatusAction | null) => { setAsking(action); setReason(''); };

  const confirm = async () => {
    if (!asking || !quotation || inFlight.current) return;
    if (asking === 'cancel' && quotation.status === 'reserved' && !reason.trim()) {
      showToast('Escribe el motivo de la cancelación.', 'warning');
      return;
    }
    inFlight.current = true;
    setRunning(asking);
    try {
      const { sameDayReserved = 0, depositCovered = true } = await changeQuotationStatus(id, asking, reason.trim());
      const warnings = [
        ...(sameDayReserved > 0 ? [`Ese día ya hay ${sameDayReserved === 1 ? 'otra reserva' : `otras ${sameDayReserved} reservas`}.`] : []),
        ...(depositCovered ? [] : ['El anticipo aún no está completo.']),
      ];
      const text = [ACTION_COPY[asking].done, ...warnings].join(' ');
      if (asking === 'discard_draft' && quotation.versionNumber > 1) {
        // Esta versión ya no existe: se regresa a la que sigue en vigor.
        setFlash(text);
        const previous = quotation.versions.filter(v => v.quotationId !== id).at(-1);
        router.push(previous ? `/quotations/${previous.quotationId}` : '/quotations', 'back', 'replace');
      } else {
        showToast(text, warnings.length ? 'warning' : 'success');
      }
      ask(null);
      notifyDataChanged();
    } catch (err) {
      showToast(saveErrorText(err), 'danger');
      // El rechazo puede ser porque ya cambió: se muestra cómo está ahora.
      if (err instanceof RefusedError || err instanceof StaleError) void load();
    } finally {
      inFlight.current = false;
      setRunning(null);
    }
  };

  const copyAs = async (kind: 'version' | 'duplicate') => {
    if (inFlight.current) return;
    inFlight.current = true;
    setRunning(kind);
    try {
      const created = await (kind === 'version' ? createQuotationVersion : duplicateQuotation)(id, requestId.current);
      requestId.current = newRequestId();
      setFlash(kind === 'version' ? `Borrador de la versión ${created.versionNumber}.` : `Copia creada: ${created.quotationNumber}. Revisa la fecha del evento.`);
      notifyDataChanged();
      router.push(`/quotations/${created.quotationId}/edit?copia`);
    } catch (err) {
      showToast(saveErrorText(err), 'danger');
    } finally {
      inFlight.current = false;
      setRunning(null);
    }
  };

  const draftVersion = quotation?.versions.find(v => v.status === 'draft' && v.quotationId !== id);
  return {
    id, state, busy, load, quotation, pages, pdfFailed, toastProps, download: file.download, canShare: file.canShare,
    share: () => file.share(message), copyMessage: () => copy(message), asking, ask, reason, setReason, confirm, running, copyAs, draftVersion,
    actions: quotation ? statusActions(quotation, canManage(user?.role)) : [],
    canPay: !!quotation && quotation.isCurrent && canReceivePayments(quotation.status) && quotation.balanceDue > 0,
    canVersion: !!quotation && canCreateVersion(quotation) && !draftVersion,
  };
}

export type QuotationDetailVM = ReturnType<typeof useQuotationDetail>;
