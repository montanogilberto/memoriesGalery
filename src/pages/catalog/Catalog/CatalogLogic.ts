import { useCallback, useState } from 'react';
import { listCatalog } from '../../../api/catalogApi';
import type { ListFilter } from '../../../api/customersApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useRemote } from '../../../hooks/useRemote';
import { canManage } from '../../../utils/session';

export function useCatalog() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<ListFilter>({ search: '', includeInactive: false });
  const remote = useRemote(useCallback(() => listCatalog(filter), [filter]));
  return {
    ...remote, filter, canManage: canManage(user?.role),
    setFilter: (change: Partial<ListFilter>) => setFilter(f => ({ ...f, ...change })),
  };
}

export type CatalogVM = ReturnType<typeof useCatalog>;
