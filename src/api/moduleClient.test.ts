import { beforeEach, expect, it, vi } from 'vitest';
import type { Session } from '../utils/session';

const session = (accessToken: string): Session => ({
  user: { userId: 7, username: 'ana', companyId: 20, role: 'employee' }, tokens: { accessToken, refreshToken: 'r', expiresAt: Date.now() + 9e6 },
});
const renewSession = vi.fn();
vi.mock('../utils/appEnv', () => ({ API_BASE_URL: 'http://test', IS_DEMO: false, MODULES_CONNECTED: true, COMPANY_ID: 20 }));
vi.mock('./authApi', () => ({ currentSession: async () => session('old'), renewSession: () => renewSession() }));

const { DuplicateError, ModuleUnavailableError, PossibleDuplicateError, RefusedError, StaleError } = await import('./errors');
const { refusal } = await import('./moduleClient');
const customers = await import('./customersApi');
const quotations = await import('./quotationsApi');
const receipts = await import('./receiptsApi');

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);
const answer = (status: number, body: unknown) => fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
const sent = (call = 0) => JSON.parse(fetchMock.mock.calls[call][1].body as string);
beforeEach(() => {
  fetchMock.mockReset();
  renewSession.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

const row = { eventCustomerId: 3, name: 'Ana', phone: null, whatsapp: null, email: null, address: null, notes: null, isActive: true, created_At: '2026-12-27T03:00:00.000Z', updated_at: null };
const input = { name: 'Ana', phone: '', whatsapp: '', email: '', address: '', notes: '' };

it('creates with the request id, and edits with the version that was read', async () => {
  answer(200, { eventCustomer: row, possibleDuplicates: [{ eventCustomerId: 1, name: 'Otra' }] });
  const saved = await customers.saveCustomer(input, { requestId: 'uuid' });
  expect(sent()).toEqual({ eventCustomers: [{ ...input, clientRequestId: 'uuid', action: 'save', companyId: 20, userId: 7 }] });
  expect(saved).toMatchObject({ customer: { phone: '', createdDate: '2026-12-26', updatedAt: null }, possibleDuplicates: ['Otra'] });

  answer(200, { eventCustomer: row, possibleDuplicates: [] });
  await customers.saveCustomer(input, { requestId: 'uuid', id: 3, expectedUpdatedAt: null });
  expect(sent(1).eventCustomers[0]).toMatchObject({ eventCustomerId: 3, expectedUpdatedAt: null });
  expect(sent(1).eventCustomers[0]).not.toHaveProperty('clientRequestId');
});

it('sends the token in a header and nothing personal in the address', async () => {
  answer(200, { eventCustomers: [], totalCount: 0 });
  await customers.listCustomers({ search: 'Ana', includeInactive: false });
  expect(fetchMock.mock.calls[0][0]).toBe('http://test/eventCustomers');
  expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer old');
});

it('renews an expired session once and repeats the request', async () => {
  renewSession.mockResolvedValue(session('new'));
  answer(401, { detail: 'Session expired' });
  answer(200, { eventCustomers: [], totalCount: 0 });
  await customers.listCustomers({ search: '', includeInactive: false });
  expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer new');

  answer(401, {});
  answer(401, {});
  await expect(customers.listCustomers({ search: '', includeInactive: false })).rejects.toThrow('sesión venció');
  expect(fetchMock).toHaveBeenCalledTimes(4);
});

it('answers null for a record that does not exist, but not for a missing route', async () => {
  answer(404, { error: 'No encontramos', code: 'NOT_FOUND' });
  expect(await customers.getCustomer(9)).toBeNull();
  answer(404, { detail: 'Not Found' });
  await expect(customers.getCustomer(9)).rejects.toBeInstanceOf(ModuleUnavailableError);
});

it('maps every refusal to an error the screens know', () => {
  expect(refusal(409, { error: 'x', code: 'STALE_DRAFT' })).toBeInstanceOf(StaleError);
  expect(refusal(409, { error: 'x', code: 'DUPLICATE', field: 'name' })).toBeInstanceOf(DuplicateError);
  expect(refusal(409, { error: 'x', code: 'POSSIBLE_DUPLICATE' })).toBeInstanceOf(PossibleDuplicateError);
  expect(refusal(403, { error: 'x', code: 'FEATURE_DISABLED' })).toBeInstanceOf(ModuleUnavailableError);
  expect(refusal(400, { error: 'Falta el precio', code: 'VALIDATION', lineNumber: 2 }).message).toBe('Concepto 2: Falta el precio.');
  expect(refusal(403, { detail: 'Forbidden' })).toBeInstanceOf(RefusedError);
  expect(refusal(500, { error: 'Error interno', code: 'INTERNAL' })).not.toBeInstanceOf(RefusedError);
});

it('sends quotation phones without format, no tax, and reads every page', async () => {
  answer(200, { quotation: { items: [{ concept: 'Set', description: null }], updated_at: 'u', notes: null } });
  const saved = await quotations.saveQuotationDraft({ customerPhone: '+52 (662) 123-4567', customerWhatsapp: '' } as never, { requestId: 'uuid' });
  expect(sent().quotations[0]).toMatchObject({ customerPhone: '+526621234567', taxMode: 'none', action: 'save_draft' });
  expect(saved).toMatchObject({ notes: '', updatedAt: 'u', items: [{ description: '' }] });

  answer(200, { quotations: [{ quotationId: 2, quotationDate: '2026-12-01', depositAmount: 5 }], totalCount: 2 });
  answer(200, { quotations: [{ quotationId: 1, quotationDate: '2026-11-01', depositAmount: 6 }], totalCount: 2 });
  expect(await quotations.listAllQuotations()).toMatchObject([{ quotationId: 2, createdDate: '2026-12-01', deposit: 5 }, { quotationId: 1 }]);
  expect(sent(2).quotations[0].page).toBe(2);
});

it('always sends the version that was read when confirming a payment', async () => {
  answer(200, { paymentReceipt: { ...row, status: 'confirmed', balance: null } });
  await receipts.confirmReceipt(4, null, false);
  expect(sent().paymentReceipts[0]).toEqual({ paymentReceiptId: 4, expectedUpdatedAt: null, allowDuplicate: false, action: 'confirm', companyId: 20, userId: 7 });
});
