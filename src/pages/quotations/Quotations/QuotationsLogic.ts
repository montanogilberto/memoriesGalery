import { useCallback, useState } from 'react';
import { listQuotations, type QuotationFilter } from '../../../api/quotationsApi';
import { useRemote } from '../../../hooks/useRemote';

export function useQuotations() {
  const [filter, setFilter] = useState<QuotationFilter>({});
  const remote = useRemote(useCallback(() => listQuotations(filter), [filter]));
  return {
    ...remote, filter, filtered: Object.values(filter).some(Boolean),
    setFilter: (change: Partial<QuotationFilter>) => setFilter(f => ({ ...f, ...change })),
    clear: () => setFilter({}),
  };
}

export type QuotationsVM = ReturnType<typeof useQuotations>;
