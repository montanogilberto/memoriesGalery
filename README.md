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

- Los módulos `quotations`, `paymentReceipts`, `eventCustomers` y `eventCatalogItems` del backend están escritos
  (rama `feat/quotations`) pero sin instalar ni probar en SQL Server. Cada uno se conecta en su archivo de `src/api`;
  las reglas de cada contrato están en `docs/contratos-backend.md`.
- Los PDF se diseñan en `src/documents/quotationDocument.ts` y `src/documents/receiptDocument.ts`.
- Cotizaciones, pagos, clientes y catálogo ya llaman al backend (`src/api/moduleClient.ts`), pero apagados: encender con
  `VITE_MODULES_CONNECTED=true` solo cuando los cuatro endpoints respondan en ese ambiente.
- La validación de empresa y rol en el login es solo de interfaz. Los endpoints de
  cotizaciones deben validarlas a partir del token de sesión.
