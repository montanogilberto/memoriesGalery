# Notas para conectar el backend

Según la sesión que escribió el backend (`smartloans_backend`, rama `feat/quotations`).
El cliente ya está escrito según estos contratos (`src/api`), probado solo con respuestas de ejemplo.
Ningún SP se ha ejecutado en SQL Server: confirmar cada punto al encenderlo.

## Común
- Fechas en UTC con `Z`; `updated_at` se regresa sin cambios como `expectedUpdatedAt` (null si nunca se actualizó).
- `save` y `save_draft` reemplazan todo el registro: un campo omitido queda vacío.
- Llave única repetida: 409 `{ error, code: "DUPLICATE", field }`.
- Cuerpo mal formado o acción desconocida (400) y 401/403 del guard: `{ detail }`. Rol sin permiso dentro de una acción: `{ error, code: "FORBIDDEN" }`.

## quotations
- El teléfono solo acepta dígitos y `+` inicial: quitar el formato al copiarlo del cliente.
- `eventCustomerId` desconocido: 400 `VALIDATION` con `field`.
- `get` regresa `{anticipo}` en un borrador y el texto ya sustituido una vez enviada. `businessName` queda fijo al enviarla.
- `discard_draft` responde "discarded" en v2 o posterior y "cancelled" en v1.

## eventCustomers
- `save` siempre responde `possibleDuplicates` (`[]` si no hay).
- El resumen cuenta los pagos por el `eventCustomerId` del propio pago.

## eventCatalogItems
- `list` ya trae descripción, categoría, precio y unidad. `categories` es una lista de textos. `pageSize` 50.
- `defaultPrice` null = preguntar cada vez.
- Nombre activo repetido (también al reactivar): `DUPLICATE` con `field: "name"`; mostrar nuestro propio texto.

## paymentReceipts
- Si la cotización tiene cliente, se guarda ese `eventCustomerId`, sin importar el enviado.
- `eventDate` y `eventType` se toman de la cotización si van vacíos; `customerName` siempre se envía.
- `quotationId` debe ser la versión en vigor. Si cambió después del borrador, `confirm` responde `QUOTATION_NOT_PAYABLE`: guardar otra vez con el nuevo id.
- **Enviar siempre `expectedUpdatedAt` en `confirm`**: solo se revisa si viene.
- El límite del saldo se revisa en `confirm`, no en `save_draft`. En un borrador `remainingBalance` puede ser negativo; sin cotización `balance` es null.
- `paymentReference`: en `transfer` se acepta la clave de rastreo completa; con otra forma de pago se rechazan 13 o más dígitos, aun con espacios o guiones. Máximo 60 caracteres. Ya está en el SP, sin ejecutar en SQL Server.
- Cancelado antes de emitir: `currentPayment` 0. Cancelado después: importes congelados.
- `issue` repetido regresa el mismo recibo; `confirm` repetido responde `INVALID_TRANSITION`: recargar con `get`.
- `eventCustomerId` o `quotationId` desconocido: 404 con `field`.
