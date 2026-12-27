import { expect, it } from 'vitest';
import { sessionFromLogin, type LoginRow } from './authApi';

const ok: LoginRow = {
  msg: 'User Valid', userId: '7', companyId: '20', roleCode: 'employee',
  session: { accessToken: 'a', refreshToken: 'r', expiresIn: 1800 },
};

it('opens a session for staff of the company', () => {
  expect(sessionFromLogin(ok, 'ana', 20).user).toEqual({ userId: 7, username: 'ana', companyId: 20, role: 'employee' });
});

it.each([
  ['bad credentials', { msg: 'User Invalid' }, 'incorrectos'],
  ['another company', { ...ok, companyId: 1 }, 'no tiene acceso'],
  ['a customer role', { ...ok, roleCode: 'borrower' }, 'no tiene acceso'],
  ['no tokens', { ...ok, session: undefined }, 'no pudo abrir la sesión'],
] as [string, LoginRow, string][])('rejects %s', (_name, row, message) => {
  expect(() => sessionFromLogin(row, 'ana', 20)).toThrow(message);
});
