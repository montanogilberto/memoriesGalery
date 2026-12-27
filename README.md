# MEMORIES GALLERY

App Ionic React (teléfono primero) para cotizaciones de eventos. Es independiente de GMO Préstamos;
solo comparte el backend POS GMO para iniciar sesión. Módulos actuales: **login**, **dashboard**, **cotizaciones**, **clientes**, **productos y servicios** y **recibos de pago**.

```bash
npm install
npm run dev:demo   # http://localhost:5174, datos ficticios: demo / demo (administrador) o empleado / demo
npm run dev        # http://localhost:5173, backend local en :8000
npm test
npm run build
```

## Configuración

Copia `.env.example` a `.env.local` y define `VITE_COMPANY_ID` con el `companyId` de
MEMORIES GALLERY en el backend POS GMO. Sin él, el login rechaza a todos.
El dominio publicado debe agregarse a `CORS_EXTRA_ORIGINS` en el backend.

## Reglas

Sigue las reglas de frontend de `Agent_POSGMO/CLAUDE.md`: MVVM (`{Modulo}Page` → `View` + `Logic`),
componentes Ionic, sin estilos en línea, `fetch` solo en `src/api`, colores solo por tokens de
`src/theme/variables.css`.

## Pendiente

- El módulo `quotations` del backend está escrito (rama `feat/quotations`) pero sin instalar ni probar en SQL Server.
  Se conecta en `src/api/quotationsApi.ts`; el PDF se diseña en `src/documents/quotationDocument.ts`.
- El módulo `paymentReceipts` del backend tampoco existe (`prd_paymentReceipt.json` en posgmo-factory).
  Se conecta en `src/api/receiptsApi.ts`; el PDF se diseña en `src/documents/receiptDocument.ts`.
- Tampoco existen `eventCustomers` (`prd_eventCustomer.json`, se conecta en `src/api/customersApi.ts`) ni
  `eventCatalogItems` (`prd_eventCatalogItem.json`, `src/api/catalogApi.ts`).
  Al conectar cada módulo, actualizar `MODULES_CONNECTED` en `src/utils/appEnv.ts`.
- La validación de empresa y rol en el login es solo de interfaz. Los endpoints de
  cotizaciones deben validarlas a partir del token de sesión.
