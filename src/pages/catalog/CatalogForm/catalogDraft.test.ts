import { expect, it } from 'vitest';
import { EMPTY_ITEM, toCatalogInput, toDraft } from './catalogDraft';

const item = (defaultPrice: string) => toCatalogInput({ ...EMPTY_ITEM, name: ' Caminito ', defaultPrice });

it('keeps an empty price as unknown, never zero', () => {
  expect(item('  ')).toMatchObject({ input: { name: 'Caminito', defaultPrice: null } });
  expect(item('0')).toMatchObject({ input: { defaultPrice: 0 } });
});

it('accepts a formatted price', () => {
  expect(item('1,250.50')).toMatchObject({ input: { defaultPrice: 1250.5 } });
});

it.each(['-5', 'abc', '1.234'])('refuses the price %s', price => {
  expect(item(price)).toMatchObject({ problem: expect.stringContaining('precio') });
});

it('refuses an empty name', () => {
  expect(toCatalogInput(EMPTY_ITEM)).toMatchObject({ problem: expect.stringContaining('nombre') });
});

it('round-trips a stored item', () => {
  const stored = { name: 'A', description: '', category: 'B', unit: 'pieza', defaultPrice: 1234567.1, eventCatalogItemId: 1, isActive: true, updatedAt: null };
  expect(toCatalogInput(toDraft(stored))).toMatchObject({ input: { defaultPrice: 1234567.1 } });
});
