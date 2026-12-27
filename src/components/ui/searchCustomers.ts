import { listCustomers } from '../../api/customersApi';
import type { PickerRow } from './PickerModal';

/** Clientes activos para PickerModal. */
export const searchCustomers = async (search: string): Promise<PickerRow<number>[]> =>
  (await listCustomers({ search, includeInactive: false })).rows
    .map(c => ({ key: c.eventCustomerId, title: c.name, detail: c.phone || c.whatsapp, value: c.eventCustomerId }));
