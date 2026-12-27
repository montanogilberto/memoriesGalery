import { expect, it } from 'vitest';
import { EMPTY_CUSTOMER, toCustomerInput } from './customerDraft';

it('needs only a name and trims it', () => {
  expect(toCustomerInput({ ...EMPTY_CUSTOMER, name: ' Ana ' })).toEqual({ input: { ...EMPTY_CUSTOMER, name: 'Ana' } });
});

it.each([
  ['an empty name', { name: '   ' }, 'nombre'],
  ['a malformed e-mail', { name: 'Ana', email: 'ana@correo' }, 'correo'],
])('refuses %s', (_case, over, message) => {
  expect(toCustomerInput({ ...EMPTY_CUSTOMER, ...over })).toMatchObject({ problem: expect.stringContaining(message) });
});
