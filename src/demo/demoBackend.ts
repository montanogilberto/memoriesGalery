/** Backend ficticio de `npm run dev:demo`. Solo se importa en desarrollo; nunca llega al build. */
import type { LoginRow } from '../api/authApi';
import { COMPANY_ID } from '../utils/appEnv';

const delay = () => new Promise(r => setTimeout(r, 700));

export async function demoLoginRow(username: string, password: string): Promise<LoginRow> {
  await delay();
  if (!['demo', 'empleado'].includes(username) || password !== 'demo') return { msg: 'User Invalid' };
  return {
    userId: 1, companyId: COMPANY_ID, roleCode: username === 'demo' ? 'admin' : 'employee',
    session: { accessToken: 'demo', refreshToken: 'demo', expiresIn: 1800 },
  };
}
