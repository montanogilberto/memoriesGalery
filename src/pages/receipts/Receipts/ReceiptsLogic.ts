import { useCallback, useState } from 'react';
import { listReceipts, type ReceiptFilter } from '../../../api/receiptsApi';
import { useRemote } from '../../../hooks/useRemote';

export function useReceipts() {
  const [filter, setFilter] = useState<ReceiptFilter>({});
  const remote = useRemote(useCallback(() => listReceipts(filter), [filter]));
  return {
    ...remote, filter, filtered: Object.values(filter).some(Boolean),
    setFilter: (change: Partial<ReceiptFilter>) => setFilter(f => ({ ...f, ...change })),
    clear: () => setFilter({}),
  };
}

export type ReceiptsVM = ReturnType<typeof useReceipts>;
