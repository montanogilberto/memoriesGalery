import type { CatalogInput, CatalogItem } from '../../../api/catalogApi';
import { parseMoney } from '../../../utils/format';

export type CatalogDraft = Omit<CatalogInput, 'defaultPrice'> & { defaultPrice: string };

export const EMPTY_ITEM: CatalogDraft = { name: '', description: '', category: '', defaultPrice: '', unit: '' };

export const toDraft = (i: CatalogItem): CatalogDraft => ({
  name: i.name, description: i.description, category: i.category, unit: i.unit,
  defaultPrice: i.defaultPrice === null ? '' : i.defaultPrice.toFixed(2),
});

/** Precio vacío = null (se pregunta cada vez); un precio mal escrito se rechaza, nunca se vuelve 0. */
export function toCatalogInput(d: CatalogDraft): { input: CatalogInput } | { problem: string } {
  const name = d.name.trim();
  if (!name) return { problem: 'Escribe el nombre del producto o servicio.' };
  const defaultPrice = d.defaultPrice.trim() ? parseMoney(d.defaultPrice) : null;
  if (d.defaultPrice.trim() && defaultPrice === null) {
    return { problem: 'Escribe un precio válido, por ejemplo 1,250.50, o déjalo vacío.' };
  }
  return { input: { name, description: d.description.trim(), category: d.category.trim(), unit: d.unit.trim(), defaultPrice } };
}
