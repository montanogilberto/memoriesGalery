import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCustomer, setCustomerActive } from '../../../api/customersApi';
import { saveErrorText } from '../../../api/errors';
import { listQuotations } from '../../../api/quotationsApi';
import { listReceipts } from '../../../api/receiptsApi';
import { useAuth } from '../../../contexts/AuthContext';
import { useRemote } from '../../../hooks/useRemote';
import { notifyDataChanged } from '../../../utils/refreshBus';
import { canManage } from '../../../utils/session';

export function useCustomerDetail() {
  const id = Number(useParams().customerId);
  const { user } = useAuth();
  const [changing, setChanging] = useState(false);
  const remote = useRemote(useCallback(async () => {
    const [found, quotations, receipts] = await Promise.all([
      getCustomer(id), listQuotations({ eventCustomerId: id }), listReceipts({ eventCustomerId: id }),
    ]);
    return found && { ...found, quotations: quotations.rows, receipts: receipts.rows };
  }, [id]));

  const setActive = async (isActive: boolean) => {
    if (changing) return;
    setChanging(true);
    try {
      await setCustomerActive(id, isActive);
      notifyDataChanged();
      remote.showToast(isActive ? 'Cliente activado.' : 'Cliente desactivado. Conserva su historial.');
    } catch (err) {
      remote.showToast(saveErrorText(err), 'danger');
    } finally {
      setChanging(false);
    }
  };

  return { ...remote, id, setActive, changing, canManage: canManage(user?.role) };
}

export type CustomerDetailVM = ReturnType<typeof useCustomerDetail>;
