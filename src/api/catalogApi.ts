import { IS_DEMO, MODULES_CONNECTED } from '../utils/appEnv';
import type { ListFilter, SaveTarget } from './customersApi';
import { ModuleUnavailableError } from './errors';
import { callModule, findInModule, targetFields, withTexts } from './moduleClient';


export interface CatalogInput {
  name: string;
  description: string;
  category: string;
  /** null = sin precio fijo: se pregunta en cada cotización. Nunca se supone 0. */
  defaultPrice: number | null;
  unit: string;
}

export interface CatalogItem extends CatalogInput {
  eventCatalogItemId: number;
  isActive: boolean;
  updatedAt: string | null;
}

export interface CatalogList { rows: CatalogItem[]; totalCount: number; categories: string[] }

type Row = Omit<CatalogItem, 'updatedAt'> & { updated_at?: string | null };

const toItem = (r: Row): CatalogItem => ({ ...withTexts(r, ['description', 'category', 'unit']), updatedAt: r.updated_at ?? null });

const remote = {
  async list(filter: ListFilter): Promise<CatalogList> {
    const { eventCatalogItems, totalCount, categories } = await callModule<{ eventCatalogItems: Row[]; totalCount: number; categories: string[] }>(
      'eventCatalogItems', 'list', { ...filter, pageSize: 200 },
    );
    return { rows: eventCatalogItems.map(toItem), totalCount, categories };
  },
  async get(id: number) {
    const found = await findInModule<{ eventCatalogItem: Row }>('eventCatalogItems', { eventCatalogItemId: id });
    return found && toItem(found.eventCatalogItem);
  },
  async save(input: CatalogInput, target: SaveTarget) {
    const saved = await callModule<{ eventCatalogItem: Row }>(
      'eventCatalogItems', 'save', { ...input, ...targetFields('eventCatalogItemId', target) },
    );
    return toItem(saved.eventCatalogItem);
  },
  async setActive(id: number, isActive: boolean) {
    await callModule('eventCatalogItems', 'set_active', { eventCatalogItemId: id, isActive });
  },
};

/** Productos y servicios reutilizables. En demostración los datos viven en memoria; el contrato está en docs/contratos-backend.md. */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoCatalog');
  if (!MODULES_CONNECTED) throw new ModuleUnavailableError();
  return remote;
}

export async function listCatalog(filter: ListFilter): Promise<CatalogList> {
  return (await backend()).list(filter);
}

export async function getCatalogItem(id: number): Promise<CatalogItem | null> {
  return (await backend()).get(id);
}

/** Las cotizaciones copian nombre y precio: guardar aquí no cambia ninguna existente. */
export async function saveCatalogItem(input: CatalogInput, target: SaveTarget): Promise<CatalogItem> {
  return (await backend()).save(input, target);
}

export async function setCatalogItemActive(id: number, isActive: boolean): Promise<void> {
  return (await backend()).setActive(id, isActive);
}
