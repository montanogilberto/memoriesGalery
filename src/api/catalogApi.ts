import { IS_DEMO } from '../utils/appEnv';
import type { ListFilter, SaveTarget } from './customersApi';
import { ModuleUnavailableError } from './errors';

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

/**
 * Productos y servicios reutilizables.
 * PENDIENTE: conectar a POST /eventCatalogItems cuando posgmo-factory genere el módulo
 * (prd_eventCatalogItem.json). Hasta entonces solo funciona en modo demostración.
 */
async function backend() {
  if (import.meta.env.DEV && IS_DEMO) return import('../demo/demoCatalog');
  throw new ModuleUnavailableError();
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
