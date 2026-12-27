import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCustomer, saveCustomer, type Customer, type CustomerInput } from '../../../api/customersApi';
import { useRemote } from '../../../hooks/useRemote';
import { useSave } from '../../../hooks/useSave';
import { EMPTY_CUSTOMER, toCustomerInput } from './customerDraft';

export function useCustomerForm() {
  const { customerId } = useParams();
  const id = customerId === undefined ? undefined : Number(customerId);
  // Se carga una sola vez: recargar en segundo plano no debe tocar lo que se está escribiendo.
  const [original, setOriginal] = useState<Customer | null>(null);
  const [draft, setDraft] = useState<CustomerInput>(EMPTY_CUSTOMER);
  const { state, load, showToast, toastProps } = useRemote(useCallback(async () => {
    if (id === undefined || original) return { exists: true };
    const found = (await getCustomer(id))?.customer;
    if (found) {
      setOriginal(found);
      setDraft(found);
    }
    return { exists: !!found };
  }, [id, original]));
  const { saving, save } = useSave(showToast);

  const submit = () => {
    const result = toCustomerInput(draft);
    if ('problem' in result) {
      showToast(result.problem, 'warning');
      return;
    }
    void save(async target => {
      const { customer, possibleDuplicates } = await saveCustomer(
        result.input, { ...target, id, expectedUpdatedAt: original?.updatedAt },
      );
      return {
        goTo: `/customers/${customer.eventCustomerId}`,
        flash: possibleDuplicates.length
          ? { message: `Cliente guardado. Revisa si ya existía: ${possibleDuplicates.join(', ')}.`, color: 'warning' }
          : { message: 'Cliente guardado.', color: 'success' },
      };
    }, id === undefined);
  };

  return {
    id, state, load, draft, saving, submit, toastProps,
    setField: (field: keyof CustomerInput, value: string) => setDraft(d => ({ ...d, [field]: value })),
  };
}

export type CustomerFormVM = ReturnType<typeof useCustomerForm>;
