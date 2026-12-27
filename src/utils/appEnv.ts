/** Única fuente de la configuración por ambiente (misma convención que POSVending). */
const PROD_API_URL = 'https://smartloansbackend.azurewebsites.net';
const DEV_API_URL = 'http://localhost:8000';

export const API_BASE_URL: string = (
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() || (import.meta.env.DEV ? DEV_API_URL : PROD_API_URL)
).replace(/\/+$/, '');

/** companyId de MEMORIES GALLERY; 0 = sin configurar, y entonces nadie entra. */
export const COMPANY_ID: number = Number(import.meta.env.VITE_COMPANY_ID) || 0;

/** Datos ficticios sin backend. `DEV` garantiza que nunca llegue a un build. */
export const IS_DEMO: boolean = import.meta.env.DEV && import.meta.env.VITE_DEMO === 'true';

/**
 * Cotizaciones, pagos, clientes y catálogo. Apagado, las pantallas dicen que el módulo no está conectado y no se ofrecen altas.
 * Encender (VITE_MODULES_CONNECTED=true) solo cuando los cuatro endpoints respondan en el backend de ese ambiente.
 */
export const MODULES_CONNECTED: boolean = IS_DEMO || import.meta.env.VITE_MODULES_CONNECTED === 'true';
