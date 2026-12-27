import { useCallback, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { listCatalog, type CatalogItem } from '../../../api/catalogApi';
import { getCustomer, listCustomers, saveCustomer } from '../../../api/customersApi';
import { getQuotation, saveQuotationDraft, type Quotation } from '../../../api/quotationsApi';
import type { PickerRow } from '../../../components/ui/PickerModal';
import { quotationPages } from '../../../documents/quotationDocument';
import { usePdfTools } from '../../../hooks/usePdfTools';
import { useRemote } from '../../../hooks/useRemote';
import { useSave } from '../../../hooks/useSave';
import { fmtMXN, todayISO } from '../../../utils/format';
import { quotationAmounts } from '../../../utils/quotationMath';
import { newRequestId } from '../../../utils/requestId';
import { emptyDraft, newItem, previewInput, toDraft, toQuotationInput, type DraftItem, type QuotationDraft } from './quotationDraft';

export const MAX_ITEMS = 100;

const searchCustomers = async (search: string): Promise<PickerRow<number>[]> =>
  (await listCustomers({ search, includeInactive: false })).rows
    .map(c => ({ key: c.eventCustomerId, title: c.name, detail: c.phone || c.whatsapp, value: c.eventCustomerId }));

const searchCatalog = async (search: string): Promise<PickerRow<CatalogItem>[]> =>
  (await listCatalog({ search, includeInactive: false })).rows.map(i => ({
    key: i.eventCatalogItemId, title: i.name, detail: i.description || i.category,
    end: i.defaultPrice === null ? 'Sin precio fijo' : fmtMXN(i.defaultPrice), value: i,
  }));

export function useQuotationForm() {
  const { quotationId } = useParams();
  const id = quotationId === undefined ? undefined : Number(quotationId);
  // Una versión o copia recién creada: al guardar se abre esa, no la cotización de la que salió.
  const [params] = useSearchParams();
  const isNew = id === undefined || params.has('copia');
  const { pdf, pdfFailed } = usePdfTools();
  const [original, setOriginal] = useState<Quotation | null>(null);
  const [draft, setDraft] = useState<QuotationDraft>(emptyDraft);
  const [registerCustomer, setRegisterCustomer] = useState(false);
  const [picker, setPicker] = useState<'customer' | 'catalog' | null>(null);
  const customerRequestId = useRef(newRequestId());
  const nextKey = useRef(2);

  // Se carga una sola vez: recargar en segundo plano no debe tocar lo que se está escribiendo.
  const { state, load, showToast, toastProps } = useRemote(useCallback(async () => {
    if (id === undefined || original) return 'editable' as const;
    const found = await getQuotation(id);
    if (!found) return 'missing' as const;
    if (found.status !== 'draft') return 'locked' as const;
    nextKey.current = found.items.length + 1;
    setOriginal(found);
    setDraft(toDraft(found));
    return 'editable' as const;
  }, [id, original]));
  const { saving, save } = useSave(showToast);

  const preview = useMemo(() => previewInput(draft), [draft]);
  const amounts = useMemo(() => quotationAmounts(preview), [preview]);
  const pages = useMemo(() => pdf && quotationPages({
    ...preview, ...amounts, quotationNumber: original?.quotationNumber ?? null, versionNumber: original?.versionNumber ?? 1,
    isCurrent: true, status: 'draft', quotationDate: todayISO(),
  }, pdf.wrap), [preview, amounts, original, pdf]);

  const change = (fields: Partial<QuotationDraft>) => setDraft(d => ({ ...d, ...fields }));
  const setItem = (key: number, fields: Partial<DraftItem>) =>
    setDraft(d => ({ ...d, items: d.items.map(i => (i.key === key ? { ...i, ...fields } : i)) }));
  const removeItem = (key: number) => setDraft(d => ({ ...d, items: d.items.filter(i => i.key !== key) }));
  const addItem = () => {
    const item = newItem(nextKey.current++);
    setDraft(d => ({ ...d, items: [...d.items, item] }));
  };

  const pickCustomer = async (customerId: number) => {
    try {
      const found = (await getCustomer(customerId))?.customer;
      if (!found) throw new Error('missing');
      change({
        eventCustomerId: customerId, customerName: found.name, customerPhone: found.phone, customerWhatsapp: found.whatsapp,
        customerEmail: found.email, customerAddress: found.address,
      });
      setRegisterCustomer(false);
      setPicker(null);
    } catch {
      showToast('No se pudo cargar el cliente. Intenta de nuevo.', 'danger');
    }
  };

  /** Copia nombre, descripción y precio; sin precio fijo queda vacío para escribirlo. */
  const pickCatalogItem = (c: CatalogItem) => {
    const item: DraftItem = {
      ...newItem(nextKey.current++), concept: c.name, description: c.description, unitPrice: c.defaultPrice === null ? '' : c.defaultPrice.toFixed(2),
    };
    // El primer concepto en blanco se aprovecha en vez de dejar un hueco.
    setDraft(d => ({ ...d, items: [...d.items.filter(i => i.concept.trim() || i.description.trim() || i.unitPrice.trim()), item] }));
    setPicker(null);
  };

  const submit = () => {
    const result = toQuotationInput(draft, amounts.subtotal);
    if ('problem' in result) {
      showToast(result.problem, 'warning');
      return;
    }
    void save(async target => {
      let input = result.input;
      if (registerCustomer && input.eventCustomerId === null) {
        const { customer } = await saveCustomer({
          name: input.customerName, phone: input.customerPhone, whatsapp: input.customerWhatsapp, email: input.customerEmail,
          address: input.customerAddress, notes: '',
        }, { requestId: customerRequestId.current });
        input = { ...input, eventCustomerId: customer.eventCustomerId };
        change({ eventCustomerId: customer.eventCustomerId });
      }
      const saved = await saveQuotationDraft(input, { ...target, id, expectedUpdatedAt: original?.updatedAt });
      return { goTo: `/quotations/${saved.quotationId}`, flash: { message: 'Borrador guardado.', color: 'success' } };
    }, isNew);
  };

  return {
    id, state, load, draft, change, setItem, addItem, removeItem, amounts, additionalCharges: preview.additionalCharges, pages, pdfFailed, saving, submit, toastProps,
    registerCustomer, setRegisterCustomer, picker, setPicker, searchCustomers, searchCatalog, pickCustomer, pickCatalogItem,
    title: original ? `Editar ${original.quotationNumber}` : id === undefined ? 'Nueva cotización' : 'Editar cotización',
  };
}

export type QuotationFormVM = ReturnType<typeof useQuotationForm>;
