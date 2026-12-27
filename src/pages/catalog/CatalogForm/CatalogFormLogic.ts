import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCatalogItem, listCatalog, saveCatalogItem, setCatalogItemActive, type CatalogItem } from '../../../api/catalogApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useRemote } from '../../../hooks/useRemote';
import { useSave } from '../../../hooks/useSave';
import { canManage } from '../../../utils/session';
import { EMPTY_ITEM, toCatalogInput, toDraft, type CatalogDraft } from './catalogDraft';

export function useCatalogForm() {
  const { itemId } = useParams();
  const { user } = useAuth();
  const id = itemId === undefined ? undefined : Number(itemId);
  const [original, setOriginal] = useState<CatalogItem | null>(null);
  const [draft, setDraft] = useState<CatalogDraft>(EMPTY_ITEM);
  const [action, setAction] = useState<'save' | 'active'>('save');
  const { state, load, showToast, toastProps } = useRemote(useCallback(async () => {
    const [{ categories }, found] = await Promise.all([
      listCatalog({ search: '', includeInactive: false }),
      id === undefined || original ? original : getCatalogItem(id),
    ]);
    // Solo la primera carga llena el formulario: recargar no debe tocar lo que se está escribiendo.
    if (found && !original) {
      setOriginal(found);
      setDraft(toDraft(found));
    }
    return { exists: id === undefined || !!found, categories };
  }, [id, original]));
  const { saving, save } = useSave(showToast);

  const submit = () => {
    const result = toCatalogInput(draft);
    if ('problem' in result) {
      showToast(result.problem, 'warning');
      return;
    }
    setAction('save');
    void save(async target => {
      await saveCatalogItem(result.input, { ...target, id, expectedUpdatedAt: original?.updatedAt });
      return { goTo: '/products', flash: { message: 'Producto guardado.', color: 'success' } };
    }, id === undefined);
  };

  const toggleActive = () => {
    if (!original) return;
    setAction('active');
    void save(async () => {
      await setCatalogItemActive(original.eventCatalogItemId, !original.isActive);
      return { goTo: '/products', flash: { message: original.isActive ? 'Producto desactivado.' : 'Producto activado.', color: 'success' } };
    }, false);
  };

  return {
    id, original, state, load, draft, saving, action, submit, toggleActive, toastProps, canManage: canManage(user?.role),
    setField: (field: keyof CatalogDraft, value: string) => setDraft(d => ({ ...d, [field]: value })),
  };
}

export type CatalogFormVM = ReturnType<typeof useCatalogForm>;
