MEMORIES GALLRY
Business Management Web Application
1. PROJECT OBJECTIVE
Build a professional, responsive web application for MEMORIES GALLRY to manage customer quotations, payment receipts, and financial transactions.
The application must replace manual document creation with an automated system that allows employees to:

1. Create quotations.
2. Manage products and services.
3. Automatically calculate prices and totals.
4. Generate professional quotation PDFs.
5. Register payments received.
6. Generate payment receipt PDFs.
7. Track customer payment history.
8. Monitor outstanding balances.
9. Share documents through WhatsApp and email.

Use the two provided reference documents as the visual foundation:

* Original quotation PDF (Cotización).
* Payment receipt image (Recibo de Pago).

Preserve their respective visual identities.
The entire application must be in Spanish (Mexico).
2. APPLICATION STRUCTURE
Create the following main navigation:
Dashboard
Business overview and financial activity.
Customers
Customer database and customer history.
Cotizaciones
Create and manage customer quotations.
Recibos de Pago
Register payments and generate payment receipts.
Productos y Servicios
Manage reusable products, services, descriptions, and prices.
Reportes
Financial summaries, quotations, payments, and outstanding balances.
Configuración
Business information, branding, document settings, and default terms.
3. COMPANY BRANDING
Official company name:
MEMORIES GALLRY
Currency: MXN (Mexican Peso).
Language: Spanish (Mexico).
Date format: DD de MMMM de YYYY.
The application must support two document designs.
Quotation branding

* Dark forest green.
* White background.
* Light gray table backgrounds.
* Elegant, professional appearance.

Payment receipt branding

* Pink gradient accents.
* White background.
* Light gray customer information panel.
* Black typography.
* Elegant floral logo.

Do not force both documents to use the same color scheme. Preserve the visual identity of each original reference.
Allow the administrator to upload and configure the official company logo.
4. MODULE 1: COTIZACIONES
4.1 Create Quotation
Allow employees to create a new quotation.
Customer information

* Customer name (required).
* Telephone number.
* WhatsApp number.
* Email.
* Address.

Event information

* Event date.
* Event type.
* Event location.
* Additional notes.

Allow the employee to select an existing customer or register a new customer.
4.2 Products and Services
Allow users to add multiple products and services dynamically.
Each item must contain:

* Concept / Product name.
* Description.
* Quantity.
* Unit price.
* Line total.

Features:

* Add product.
* Remove product.
* Edit description.
* Change quantity.
* Change unit price.
* Add custom services.
* Select from predefined products.
* Reuse saved descriptions.

Example catalog:

* Caminito Floral.
* Tripié de Bienvenida.
* Centros de mesa.
* Arreglos florales.
* Decoración floral.
* Personalización en vinil.
* Other custom services.

Never assume fixed prices. All prices must be configurable.
4.3 Automatic Calculations
Calculate automatically:

* Subtotal.
* Discounts.
* Additional charges.
* Total.
* Deposit percentage.
* Deposit amount.
* Remaining balance.

Default deposit: 50%.
Example:
Total: $2,300.00 MXN
Deposit (50%): $1,150.00 MXN
Remaining balance: $1,150.00 MXN
All calculations must update immediately when quantities, prices, or discounts change.
4.4 Terms and Conditions
Include editable default terms:

1. Los precios incluyen la preparación, montaje y arreglos descritos.
2. Para reservar la fecha se requiere un anticipo del 50%.
3. Los datos personalizados para el vinil deberán ser confirmados con anticipación.

Allow employees to add, edit, or remove terms for individual quotations.
4.5 Live Quotation Preview
Display a real-time PDF-style preview.
Document structure:
HEADER:

* MEMORIES GALLRY.
* COTIZACIÓN.
* Quotation date.
* Customer information.

BODY:

* Concepto.
* Descripción de Servicios / Productos.
* Quantity and prices.
* Financial summary.

FOOTER:

* Terms and Conditions.
* Thank-you message:

"¡Gracias por confiar en MEMORIES GALLRY para tu evento!"
4.6 PDF Generation
Generate professional, printable PDFs.
Requirements:

* A4 paper format.
* Spanish language.
* Original quotation branding.
* Proper spacing and alignment.
* Dynamic tables.
* Correct MXN formatting.
* Multiple-page support.
* Avoid splitting individual quotation items across pages.

PDF content must come from saved quotation data, never hardcoded information.
4.7 Quotation Management
Create a quotation history screen.
Display:

* Quotation number.
* Customer name.
* Creation date.
* Event date.
* Total.
* Deposit.
* Remaining balance.
* Quotation status.
* Payment status.

Quotation statuses:

* Draft.
* Sent.
* Accepted.
* Rejected.
* Reserved.
* Completed.
* Cancelled.

Allow users to:

* Search quotations.
* Filter by status and date.
* Open quotations.
* Edit drafts.
* Duplicate quotations.
* Download PDFs.
* Share through WhatsApp.
* Update quotation status.

Generate unique sequential quotation numbers.
Example: COT-2026-0001.
5. MODULE 2: RECIBOS DE PAGO
5.1 Objective
Create a complete payment receipt management system.
The module must allow employees to register payments actually received from customers and automatically generate professional PDF receipts.
Use the uploaded payment receipt image as the visual reference.
5.2 Create Payment Receipt
Create a section called:
"Recibos de Pago"
Receipt information

* Receipt number (automatically generated).
* Receipt date.
* Customer.
* Related quotation (optional).
* Related event (optional).

Customer information

* Customer name.
* Telephone number.
* Address.

Automatically populate information when selecting an existing customer.
Preserve historical customer information on previously generated receipts.
5.3 Payment Details
Each receipt must support one or multiple payment concepts.
Fields:

* Description.
* Currency.
* Amount.

Example:
Description: Set decorativo navideño.
Currency: MXN.
Amount: $2,650.00.
5.4 Payment Information
Include:

* Payment amount received.
* Payment date.
* Payment method.
* Payment reference (optional).
* Additional notes.

Payment methods:

* Cash.
* Bank transfer.
* Card.
* Other.

IMPORTANT:
A payment receipt must represent an actual payment received.
Never generate a payment receipt for an expected or pending payment.
5.5 Automatic Financial Calculations
Calculate:

* Subtotal.
* Discounts.
* Additional charges.
* Total received.

When connected to a quotation, display:

* Original quotation total.
* Previously received payments.
* Current payment.
* Cumulative amount received.
* Remaining balance.

Example:
Quotation total: $2,300.00 MXN.
Previous payments: $500.00 MXN.
Current payment: $650.00 MXN.
Total received: $1,150.00 MXN.
Remaining balance: $1,150.00 MXN.
Support partial and full payments.
Do not confuse the current receipt amount with cumulative payments.
5.6 Payment Receipt PDF Design
Reproduce the visual identity of the uploaded receipt.
Header

* Company logo.
* MEMORIES GALLRY.
* Title: RECIBO DE PAGO.
* Date.
* Receipt number.

Customer Information
Section title:
INFORMACIÓN DEL CLIENTE
Display:

* NOMBRE.
* TELÉFONO.
* DIRECCIÓN.

Payment Details
Table columns:

* DESCRIPCIÓN.
* MONEDA.
* TOTAL.

Below the table:

* Subtotal.
* Discounts or additional charges, when applicable.
* TOTAL.

Make the final amount visually prominent.
Footer
Include:

* Signature line.
* Label: Firma de recibido.
* Message: ¡Agradecemos su confianza!
* Disclaimer: Documento no válido como factura.

The signature line must be available for physical signatures after printing.
Design requirements

* A4 paper format.
* Pink gradient header and section accents.
* White background.
* Light gray information panel.
* Black typography.
* Floral logo.
* Clean professional spacing.
* Multiple-page support when necessary.

5.7 Receipt Numbering
Generate unique sequential receipt numbers.
Example:
REC-2026-0001
REC-2026-0002
REC-2026-0003
Never reuse receipt numbers, including cancelled receipts.
5.8 Receipt Management
Create a receipt history screen.
Display:

* Receipt number.
* Customer name.
* Date.
* Payment method.
* Amount received.
* Related quotation.
* Status.

Allow employees to:

* Search receipts.
* Filter by date.
* Filter by customer.
* Open receipt details.
* Download PDFs.
* Print.
* Share through WhatsApp.
* View payment history.
* Create new receipts.

Cancelled receipts must remain in the system with their cancellation status.
6. INTEGRATION BETWEEN QUOTATIONS AND PAYMENTS
This is one of the most important parts of the application.
A quotation can have multiple payment receipts.
The application must maintain a consistent payment history.
Example workflow

1. Employee creates a quotation for $2,300 MXN.
2. Customer accepts the quotation.
3. Customer pays a $1,150 MXN deposit.
4. Employee registers the payment.
5. Application generates receipt REC-2026-0001.
6. The quotation payment summary updates automatically.
7. Customer later pays the remaining $1,150 MXN.
8. Employee generates another payment receipt.
9. The quotation is marked as fully paid.

Payment statuses

* Pending.
* Partially Paid.
* Fully Paid.

Business rules

* Only confirmed payments count toward the balance.
* Generating a receipt must not automatically confirm a payment.
* Prevent accidental duplicate payment registration.
* Never allow the cumulative received amount to exceed the agreed total without an explicitly authorized additional charge or adjustment.
* Preserve the history of every payment.
* Never silently modify historical receipts.

7. CUSTOMER MANAGEMENT
Create a shared customer database.
Customer information:

* Customer name.
* Telephone.
* WhatsApp.
* Email.
* Address.
* Registration date.
* Notes.

Each customer must have a profile containing:
Quotations
All quotations created for the customer.
Payment Receipts
All receipts issued to the customer.
Financial Summary

* Total quoted.
* Total received.
* Outstanding balance.
* Number of quotations.
* Number of payments.

Allow employees to open and download historical documents.
Both modules must use the same customer records.
8. DASHBOARD
Create a professional business dashboard.
Display:
Financial indicators

* Total quotations.
* Total quoted amount.
* Total payments received.
* Outstanding balances.
* Pending quotations.

Recent activity

* Recently created quotations.
* Recently generated receipts.
* Recent customer registrations.

Quick actions

* Nueva Cotización.
* Nuevo Recibo de Pago.
* Nuevo Cliente.

Make the dashboard easy to understand for non-technical employees.
9. CUSTOMER COMMUNICATION
Provide the following actions:

* Download PDF.
* Print PDF.
* Share through WhatsApp.
* Send through email.
* Copy message to clipboard.

WhatsApp quotation message
Hola, [Cliente].
Te compartimos la cotización de MEMORIES GALLRY para tu evento.
Total: $[Total] MXN.
Anticipo para reservar: $[Anticipo] MXN.
Adjuntamos tu cotización con el detalle de los servicios.
¡Gracias por confiar en nosotros!
WhatsApp payment receipt message
Hola, [Cliente].
Te compartimos tu recibo de pago de MEMORIES GALLRY.
Recibo: [Número].
Cantidad recibida: $[Cantidad] MXN.
¡Agradecemos tu confianza!
The application must provide the PDF file for sharing, not just generate a text message.
10. PRODUCTS AND SERVICES MANAGEMENT
Create a reusable product and service catalog.
Fields:

* Product/service name.
* Description.
* Category.
* Default price.
* Unit.
* Active/inactive status.

Allow administrators to:

* Create products.
* Edit products.
* Update
