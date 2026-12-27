import { useCallback, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCustomer } from '../../../api/customersApi';
import { getQuotation, listQuotations, type QuotationSummary } from '../../../api/quotationsApi';
import { getReceipt, saveReceiptDraft, type Receipt } from '../../../api/receiptsApi';
import type { PickerRow } from '../../../components/ui/PickerModal';
import { searchCustomers } from '../../../components/ui/searchCustomers';
import { receiptPages } from '../../../documents/receiptDocument';
import { usePdfTools } from '../../../hooks/usePdfTools';
import { useRemote } from '../../../hooks/useRemote';
import { useSave } from '../../../hooks/useSave';
import { fmtMXN } from '../../../utils/format';
import { receiptBalance } from '../../../utils/receiptMath';
import { canReceivePayments } from '../../../utils/receiptStatus';
import { emptyDraft, newItem, previewAmounts, toDraft, toReceiptInput, type DraftItem, type ReceiptDraft } from './receiptDraft';

export const MAX_ITEMS = 50;

/** La cotización ligada y lo que falta por pagar de ella. */
type LinkedQuotation = Pick<QuotationSummary, 'quotationId' | 'quotationNumber' | 'agreedTotal' | 'paidAmount' | 'balanceDue'>;

/** Solo las que admiten pagos y todavía deben algo. */
const searchQuotations = async (search: string): Promise<PickerRow<number>[]> =>
  (await listQuotations({ search })).rows.filter(q => canReceivePayments(q.status) && q.balanceDue > 0).map(q => ({
    key: q.quotationId, title: q.customerName, detail: q.quotationNumber, end: `Debe ${fmtMXN(q.balanceDue)}`, value: q.quotationId,
  }));

/** Datos del cliente y del evento para el pago; el importe siempre lo escribe una persona. */
async function fromQuotation(id: number): Promise<{ linked: LinkedQuotation; fields: Partial<ReceiptDraft> } | null> {
  const q = await getQuotation(id);
  if (!q?.isCurrent || !canReceivePayments(q.status) || q.balanceDue <= 0) return null;
  return {
    linked: q,
    fields: {
      eventCustomerId: q.eventCustomerId, customerName: q.customerName, customerPhone: q.customerPhone, customerAddress: q.customerAddress,
      eventDate: q.eventDate ?? '', eventType: q.eventType,
    },
  };
}

/** Al elegir cotización, un concepto en blanco recibe una descripción editable. */
const withConcept = (items: DraftItem[], quotationNumber: string): DraftItem[] =>
  (items.length === 1 && !items[0].description.trim() ? [{ ...items[0], description: `Pago de la cotización ${quotationNumber}` }] : items);

/** Tres entradas: pago suelto, pago de una cotización y edición de uno sin confirmar. */
export function useReceiptForm() {
  const { receiptId, quotationId } = useParams();
  const id = receiptId === undefined ? undefined : Number(receiptId);
  const startQuotation = quotationId === undefined ? undefined : Number(quotationId);
  const { pdf, pdfFailed } = usePdfTools();
  const [original, setOriginal] = useState<Receipt | null>(null);
  const [draft, setDraft] = useState<ReceiptDraft>(emptyDraft);
  const [linked, setLinked] = useState<LinkedQuotation | null>(null);
  const [picker, setPicker] = useState<'customer' | 'quotation' | null>(null);
  const nextKey = useRef(2);
  const loaded = useRef(false);

  // Se carga una sola vez: recargar en segundo plano no debe tocar lo que se está escribiendo.
  const { state, load, showToast, toastProps } = useRemote(useCallback(async () => {
    if (loaded.current) return 'editable' as const;
    if (startQuotation !== undefined) {
      const found = await fromQuotation(startQuotation);
      if (!found) return 'unpayable' as const;
      setLinked(found.linked);
      setDraft(d => ({ ...d, ...found.fields, items: withConcept(d.items, found.linked.quotationNumber) }));
    } else if (id !== undefined) {
      const found = await getReceipt(id);
      if (!found) return 'missing' as const;
      if (found.status !== 'draft') return 'locked' as const;
      // Si la cotización ya tiene otra versión en vigor, el pago pasa a esa al guardar.
      if (found.quotationNumber) {
        const { rows } = await listQuotations({ search: found.quotationNumber });
        setLinked(rows.find(q => q.quotationNumber === found.quotationNumber) ?? null);
      }
      nextKey.current = found.items.length + 1;
      setOriginal(found);
      setDraft(toDraft(found));
    } else {
      // Comprueba que el módulo está conectado antes de mostrar el formulario.
      await listQuotations({ search: '' });
    }
    loaded.current = true;
    return 'editable' as const;
  }, [id, startQuotation]));
  const { saving, save } = useSave(showToast);

  const amounts = useMemo(() => previewAmounts(draft), [draft]);
  const balance = useMemo(() => linked && receiptBalance(linked.agreedTotal, linked.paidAmount, amounts.total), [linked, amounts]);
  const pages = useMemo(() => pdf && receiptPages({
    ...draft, ...amounts, balance, quotationNumber: linked?.quotationNumber ?? null, receiptNumber: null, receiptDate: null, status: 'draft',
  }, pdf.wrap), [draft, amounts, balance, linked, pdf]);

  const change = (fields: Partial<ReceiptDraft>) => setDraft(d => ({ ...d, ...fields }));
  const setItem = (key: number, fields: Partial<DraftItem>) =>
    setDraft(d => ({ ...d, items: d.items.map(i => (i.key === key ? { ...i, ...fields } : i)) }));
  const removeItem = (key: number) => setDraft(d => ({ ...d, items: d.items.filter(i => i.key !== key) }));
  const addItem = () => {
    const item = newItem(nextKey.current++);
    setDraft(d => ({ ...d, items: [...d.items, item] }));
  };

  const pickQuotation = async (pickedId: number) => {
    try {
      const found = await fromQuotation(pickedId);
      if (!found) {
        showToast('Esta cotización ya no admite pagos.', 'warning');
        return;
      }
      setLinked(found.linked);
      setDraft(d => ({ ...d, ...found.fields, items: withConcept(d.items, found.linked.quotationNumber) }));
      setPicker(null);
    } catch {
      showToast('No se pudo cargar la cotización. Intenta de nuevo.', 'danger');
    }
  };

  const pickCustomer = async (customerId: number) => {
    try {
      const found = (await getCustomer(customerId))?.customer;
      if (!found) throw new Error('missing');
      change({
        eventCustomerId: customerId, customerName: found.name, customerPhone: found.phone || found.whatsapp, customerAddress: found.address,
      });
      setPicker(null);
    } catch {
      showToast('No se pudo cargar el cliente. Intenta de nuevo.', 'danger');
    }
  };

  const submit = () => {
    const result = toReceiptInput(draft, linked?.quotationId ?? null);
    if ('problem' in result) {
      showToast(result.problem, 'warning');
      return;
    }
    void save(async target => {
      const saved = await saveReceiptDraft(result.input, { ...target, id, expectedUpdatedAt: original?.updatedAt });
      return { goTo: `/receipts/${saved.paymentReceiptId}`, flash: { message: 'Pago registrado. Falta confirmar que lo recibiste.', color: 'success' } };
    }, id === undefined);
  };

  return {
    id, state, load, draft, change, setItem, addItem, removeItem, amounts, balance, linked, unlink: () => setLinked(null), pages, pdfFailed,
    saving, submit, toastProps, picker, setPicker, searchCustomers, searchQuotations, pickCustomer, pickQuotation,
    title: id === undefined ? 'Registrar pago' : 'Editar pago',
    backTo: id !== undefined ? `/receipts/${id}` : startQuotation !== undefined ? `/quotations/${startQuotation}` : '/receipts',
  };
}

export type ReceiptFormVM = ReturnType<typeof useReceiptForm>;
