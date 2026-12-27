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

/** Los módulos de captura solo existen en la demostración hasta que se conecten al backend; sin esto no se ofrecen altas. */
export const MODULES_CONNECTED = import.meta.env.DEV && IS_DEMO;
