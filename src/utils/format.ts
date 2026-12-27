const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
export const fmtMXN = (n: number): string => mxn.format(n);

/** Hoy en Hermosillo (UTC-7, sin horario de verano) como 'YYYY-MM-DD'. */
export const todayISO = (): string => new Date(Date.now() - 7 * 3_600_000).toISOString().slice(0, 10);

/** Fecha y hora UTC del backend → su día en Hermosillo 'YYYY-MM-DD'. */
export const dayOf = (utc: string): string => new Date(Date.parse(utc) - 7 * 3_600_000).toISOString().slice(0, 10);

export const addDaysISO = (iso: string, days: number): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const day = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** 'YYYY-MM-DD' → "21 oct 2026" */
export const fmtDay = (iso: string | null): string => (iso ? day.format(new Date(`${iso}T00:00:00Z`)) : 'Sin fecha');

const longDay = new Intl.DateTimeFormat('es-MX', { month: 'long', timeZone: 'UTC' });
/** 'YYYY-MM-DD' → "09 de Noviembre de 2026" (formato de los documentos). */
export const fmtDocumentDate = (iso: string): string => {
  const month = longDay.format(new Date(`${iso}T00:00:00Z`));
  return `${iso.slice(8, 10)} de ${month[0].toUpperCase()}${month.slice(1)} de ${iso.slice(0, 4)}`;
};

/** "1,250.5" → 1250.5; null si no es un importe válido con máximo 2 decimales. Nunca supone 0. */
export const parseMoney = (text: string): number | null => {
  const clean = text.trim().replace(/^\$\s*/, '');
  if (!/^(\d{1,9}|\d{1,3}(,\d{3}){1,2})(\.\d{1,2})?$/.test(clean)) return null;
  return Number(clean.replaceAll(',', ''));
};
