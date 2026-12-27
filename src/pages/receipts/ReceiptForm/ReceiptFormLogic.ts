import { useIonRouter } from '@ionic/react';
import { useMemo, useRef, useState } from 'react';
import { ModuleUnavailableError } from '../../../api/errors';
import { createReceipt, type PaymentMethod } from '../../../api/receiptsApi';
import { receiptPages } from '../../../documents/receiptDocument';
import { usePdfTools } from '../../../hooks/usePdfTools';
import { useToast } from '../../../hooks/useToast';
import { parseMoney, todayISO } from '../../../utils/format';
import { notifyDataChanged } from '../../../utils/refreshBus';
import { newRequestId } from '../../../utils/requestId';
import { draftTotal, toReceiptInput, type DraftItem, type ReceiptDraft } from './receiptDraft';

export const MAX_ITEMS = 50;

export function useReceiptForm() {
  const router = useIonRouter();
  const { showToast, toastProps } = useToast();
  const { pdf, pdfFailed } = usePdfTools();
  const requestId = useRef(newRequestId());
  const nextKey = useRef(2);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<ReceiptDraft>(() => ({
    receiptDate: todayISO(), customerName: '', customerPhone: '', customerAddress: '', paymentMethod: null, paymentReference: '',
    items: [{ key: 1, description: '', amount: '' }],
  }));

  const setField = (field: Exclude<keyof ReceiptDraft, 'items' | 'paymentMethod'>, value: string) =>
    setDraft(d => ({ ...d, [field]: value }));
  const setPaymentMethod = (paymentMethod: PaymentMethod) => setDraft(d => ({ ...d, paymentMethod }));
  const setItem = (key: number, change: Partial<DraftItem>) =>
    setDraft(d => ({ ...d, items: d.items.map(i => (i.key === key ? { ...i, ...change } : i)) }));
  const addItem = () =>
    setDraft(d => ({ ...d, items: [...d.items, { key: nextKey.current++, description: '', amount: '' }] }));
  const removeItem = (key: number) => setDraft(d => ({ ...d, items: d.items.filter(i => i.key !== key) }));

  const total = draftTotal(draft.items);
  const pages = useMemo(() => pdf && receiptPages({
    ...draft,
    receiptDate: draft.receiptDate || todayISO(),
    items: draft.items.map(i => ({ description: i.description, amount: parseMoney(i.amount) ?? 0 })),
    receiptNumber: null, total, status: 'issued',
  }, pdf.wrap), [draft, total, pdf]);

  const save = async () => {
    if (saving) return;
    const result = toReceiptInput(draft);
    if ('problem' in result) {
      showToast(result.problem, 'warning');
      return;
    }
    setSaving(true);
    try {
      const receipt = await createReceipt(result.input, requestId.current);
      notifyDataChanged();
      router.push(`/receipts/${receipt.paymentReceiptId}`, 'forward', 'replace');
    } catch (err) {
      showToast(
        err instanceof ModuleUnavailableError
          ? 'Los recibos aún no están conectados al servidor.'
          : 'No se pudo guardar el recibo. Intenta de nuevo.', 'danger',
      );
      setSaving(false);
    }
  };

  return { draft, setField, setPaymentMethod, setItem, addItem, removeItem, total, pages, pdfFailed, saving, save, toastProps };
}

export type ReceiptFormVM = ReturnType<typeof useReceiptForm>;
