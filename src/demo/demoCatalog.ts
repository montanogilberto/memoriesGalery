/** Catálogo ficticio de `npm run dev:demo`; los precios son inventados y se pierde al recargar. */
import type { CatalogInput, CatalogItem, CatalogList } from '../api/catalogApi';
import type { ListFilter, SaveTarget } from '../api/customersApi';
import { DuplicateError, StaleError } from '../api/errors';

const delay = () => new Promise(r => setTimeout(r, 600));

const store: CatalogItem[] = ([
  ['Caminito floral', 'Flores', 1500, 'juego'], ['Centros de mesa', 'Flores', 400, 'pieza'],
  ['Tripié de bienvenida', 'Decoración', 800, 'pieza'], ['Decoración floral', 'Decoración', null, ''],
  ['Personalización en vinil', 'Vinil', null, 'servicio'],
] as [string, string, number | null, string][]).map(([name, category, defaultPrice, unit], i) => ({
  eventCatalogItemId: i + 1, name, description: '', category, defaultPrice, unit, isActive: true, updatedAt: null,
}));
const requests = new Map<string, CatalogItem>();

function checkName(name: string, id?: number) {
  const same = (i: CatalogItem) => i.name.toLowerCase() === name.toLowerCase() && i.eventCatalogItemId !== id;
  if (store.some(i => i.isActive && same(i))) throw new DuplicateError();
}

export async function list({ search, includeInactive }: ListFilter): Promise<CatalogList> {
  await delay();
  const q = search.trim().toLowerCase();
  const rows = store
    .filter(i => (includeInactive || i.isActive) && [i.name, i.description, i.category].some(v => v.toLowerCase().includes(q)))
    .sort((a, b) => a.category.localeCompare(b.category, 'es') || a.name.localeCompare(b.name, 'es'));
  const categories = [...new Set(store.filter(i => i.isActive && i.category).map(i => i.category))].sort();
  return { rows, totalCount: rows.length, categories };
}

export async function get(id: number): Promise<CatalogItem | null> {
  await delay();
  return store.find(i => i.eventCatalogItemId === id) ?? null;
}

export async function save(input: CatalogInput, { id, requestId, expectedUpdatedAt }: SaveTarget): Promise<CatalogItem> {
  await delay();
  const existing = requests.get(requestId);
  if (id === undefined && existing) return existing;
  const i = store.findIndex(x => x.eventCatalogItemId === id);
  if (id !== undefined && store[i].updatedAt !== expectedUpdatedAt) throw new StaleError();
  if (id === undefined || store[i].isActive) checkName(input.name, id);
  if (id !== undefined) return (store[i] = { ...store[i], ...input, updatedAt: new Date().toISOString() });
  const item = { ...input, eventCatalogItemId: store.length + 1, isActive: true, updatedAt: null };
  store.push(item);
  requests.set(requestId, item);
  return item;
}

export async function setActive(id: number, isActive: boolean): Promise<void> {
  await delay();
  const i = store.findIndex(x => x.eventCatalogItemId === id);
  if (isActive) checkName(store[i].name, id);
  store[i] = { ...store[i], isActive, updatedAt: new Date().toISOString() };
}
