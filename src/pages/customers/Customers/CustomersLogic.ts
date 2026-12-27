import { useCallback, useState } from 'react';
import { listCustomers, type ListFilter } from '../../../api/customersApi';
import { useRemote } from '../../../hooks/useRemote';

export function useCustomers() {
  const [filter, setFilter] = useState<ListFilter>({ search: '', includeInactive: false });
  const remote = useRemote(useCallback(() => listCustomers(filter), [filter]));
  return { ...remote, filter, setFilter: (change: Partial<ListFilter>) => setFilter(f => ({ ...f, ...change })) };
}

export type CustomersVM = ReturnType<typeof useCustomers>;
