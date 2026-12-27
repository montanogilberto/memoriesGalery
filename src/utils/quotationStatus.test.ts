import { expect, it } from 'vitest';
import { canCreateVersion, statusActions } from './quotationStatus';

const row = (status: Parameters<typeof statusActions>[0]['status'], isCurrent = true) => ({ status, isCurrent });

it('offers only the steps the status allows', () => {
  expect(statusActions(row('draft'), true)).toEqual(['send', 'discard_draft']);
  expect(statusActions(row('sent'), true)).toEqual(['accept', 'reject', 'cancel']);
  expect(statusActions(row('accepted'), true)).toEqual(['reserve', 'reject', 'cancel']);
  for (const final of ['rejected', 'completed', 'cancelled'] as const) expect(statusActions(row(final), true)).toEqual([]);
});

it('lets only managers cancel a reserved quotation', () => {
  expect(statusActions(row('reserved'), true)).toEqual(['complete', 'cancel']);
  expect(statusActions(row('reserved'), false)).toEqual(['complete']);
});

it('never changes a superseded version', () => {
  expect(statusActions(row('sent', false), true)).toEqual([]);
  expect(canCreateVersion(row('sent', false))).toBe(false);
  expect(canCreateVersion(row('reserved'))).toBe(false);
});
