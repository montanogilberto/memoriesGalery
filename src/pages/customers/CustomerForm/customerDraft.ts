import type { CustomerInput } from '../../../api/customersApi';

export const EMPTY_CUSTOMER: CustomerInput = { name: '', phone: '', whatsapp: '', email: '', address: '', notes: '' };

/** El cliente listo para guardar, o qué falta corregir. Solo el nombre es obligatorio. */
export function toCustomerInput(d: CustomerInput): { input: CustomerInput } | { problem: string } {
  const input: CustomerInput = {
    name: d.name.trim(), phone: d.phone.trim(), whatsapp: d.whatsapp.trim(), email: d.email.trim(),
    address: d.address.trim(), notes: d.notes.trim(),
  };
  if (!input.name) return { problem: 'Escribe el nombre del cliente.' };
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return { problem: 'Revisa el correo, por ejemplo nombre@correo.com.' };
  return { input };
}
