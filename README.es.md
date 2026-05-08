# whatsapp-business-ai-template

Template reusable para vender asistentes de WhatsApp con IA a negocios locales.

English guide: [README.md](README.md)

La idea es simple: Twilio recibe mensajes de WhatsApp, el backend carga información del negocio, responde cosas comunes sin IA cuando puede, y llama a OpenAI solo cuando hace falta.

No es un SaaS gigante. No hay dashboard todavía. Para clientes reales, Google Sheets es el panel editable del dueño.

## Setup Rápido

```bash
npm install
cp .env.example .env
npm run validate:business
npm run dev
```

Abre:

```text
http://localhost:3000/health
```

Con los placeholders de `.env.example`, el servidor puede arrancar. Para respuestas con IA, reemplaza `OPENAI_API_KEY` y `OPENAI_MODEL`.

## Cómo Pensarlo

Cada mensaje pasa por este flujo:

```text
Twilio webhook
  -> normalizar mensaje
  -> validar firma de Twilio si está activada
  -> bloquear abuso, duplicados y límites
  -> cargar datos del negocio
  -> responder estático si se puede
  -> llamar OpenAI solo si hace falta
  -> responder TwiML a Twilio
```

OpenAI se salta si el mensaje está duplicado, está muy largo, el usuario está limitado, el negocio llegó a su límite, una respuesta estática alcanza, o faltan datos.

## La Carpeta Del Negocio

Cada negocio vive en una sola carpeta:

```text
businesses/starter-business/
  START_HERE.md
  setup/
    business_profile.json
    bot_rules.md
  knowledge/
    menu.json
    faqs.md
```

`setup/` es para configurar el negocio y reglas del bot.

`knowledge/` es para la información que alimenta al asistente.

Para un negocio real, mi recomendación es que el dueño edite Google Sheets, no archivos JSON. Estos archivos locales sirven para demos, fallback y clientes muy simples.

Para crear un nuevo negocio:

```bash
npm run create:business -- my-client-slug
```

Luego configura:

```env
BUSINESS_SLUG=my-client-slug
BUSINESS_DATA_SOURCE=local
```

## ¿Dónde Corre El Bot?

El bot no debe correr en la compu del dueño.

Para venderlo como servicio, el backend debe estar corriendo todo el tiempo en un servidor o cloud. Por ejemplo:

- Render
- Railway
- Fly.io
- DigitalOcean
- AWS
- Google Cloud
- Un VPS sencillo

El flujo real sería:

```text
Cliente escribe por WhatsApp
  -> Twilio recibe el mensaje
  -> Twilio llama tu backend público en la nube
  -> Tu backend responde
  -> Twilio manda la respuesta por WhatsApp
```

La compu del dueño puede estar apagada. El dueño solo necesita abrir Google Sheets cuando quiera cambiar precios, horarios, FAQs o disponibilidad.

Tu trabajo como developer sería mantener:

- El backend en la nube
- Variables de entorno
- Twilio
- OpenAI
- Google Sheets/service account
- Logs y errores

El dueño mantiene:

- Precios
- Menú/servicios
- FAQs
- Promos
- Horarios
- Disponibilidad

## Arquitectura

```text
src/server.js                 Arranca el servidor
src/app.js                    Express app y rutas
src/config/                   Variables de entorno y límites
src/channels/whatsapp/        Adaptador de Twilio
src/assistant/                Pipeline principal del asistente
src/protection/               Anti-abuso y control de costos
src/business/                 Carga de datos locales o Google Sheets
src/ai/                       Intents estáticos, prompt y OpenAI
src/store/                    Contadores en memoria para MVP
docs/                         Docs de cliente, venta y producción
businesses/                   Workspaces editables por negocio
```

La separación importante:

- El código de WhatsApp solo recibe y responde payloads de Twilio.
- El pipeline del asistente decide qué respuesta mandar.
- La carga de datos del negocio está separada del prompt.
- Anti-abuso corre antes de cualquier llamada a OpenAI.

## Variables De Entorno

Copia `.env.example`:

```bash
cp .env.example .env
```

Reemplaza esto antes de un demo real:

- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `BUSINESS_SLUG`

Para una prueba rápida local, `BUSINESS_SLUG=starter-business` puede quedarse así.

Reemplaza esto al conectar Twilio:

- `TWILIO_AUTH_TOKEN`, requerido cuando `TWILIO_VALIDATE_SIGNATURE=true`
- `TWILIO_ACCOUNT_SID`, referencia de tu proyecto de Twilio
- `TWILIO_WHATSAPP_FROM`, número de WhatsApp de Twilio o Sandbox

Reemplaza esto solo para Google Sheets:

- `GOOGLE_SHEETS_SPREADSHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_PRIVATE_KEY`

Para desarrollo local:

```env
BUSINESS_SLUG=starter-business
BUSINESS_DATA_SOURCE=local
TWILIO_VALIDATE_SIGNATURE=false
```

Para producción:

```env
TWILIO_VALIDATE_SIGNATURE=true
```

## Correr Con Archivos Locales

```bash
npm run dev
```

Validar el negocio seleccionado:

```bash
npm run validate:business
```

Esto carga:

```text
businesses/{BUSINESS_SLUG}/setup/business_profile.json
businesses/{BUSINESS_SLUG}/setup/bot_rules.md
businesses/{BUSINESS_SLUG}/knowledge/menu.json
businesses/{BUSINESS_SLUG}/knowledge/faqs.md
```

## Conectar Twilio Sandbox

Exponer tu servidor local:

```bash
ngrok http 3000
```

En Twilio WhatsApp Sandbox, configura el webhook inbound:

```text
https://YOUR_NGROK_URL/whatsapp
```

Usa HTTP `POST`.

Prueba desde WhatsApp:

- `Hola, ¿tienen menú?`
- `¿A qué hora cierran?`
- `¿Aceptan tarjeta?`
- `¿Tienen entrega a domicilio?`
- `Quiero hacer un pedido`

## Google Sheets Como Panel Del Dueño

Esta es la forma recomendada para clientes reales.

El dueño no toca código. Solo edita una hoja.

Configura:

```env
BUSINESS_DATA_SOURCE=google_sheets
GOOGLE_SHEETS_SPREADSHEET_ID=replace_me
GOOGLE_SERVICE_ACCOUNT_EMAIL=replace_me
GOOGLE_PRIVATE_KEY=replace_me
GOOGLE_SHEETS_CACHE_SECONDS=300
```

Comparte el spreadsheet con el email del service account.

Tabs requeridas:

- `Business_Info`
- `Menu`
- `FAQs`
- `Promos`
- `Rules`

Columnas requeridas:

```text
Business_Info: Field | Value
Menu: Category | Item | Description | Price | Available | Notes
FAQs: Question | Answer | Active
Promos: PromoName | Description | Active | StartDate | EndDate
Rules: Rule | Value
```

Campos recomendados en `Business_Info`:

```text
Name
Type
Description
Hours
Address
PaymentMethods
Delivery
ServiceArea
Phone
```

Usa `YES` y `NO` para `Available` y `Active`.

La información se cachea por `GOOGLE_SHEETS_CACHE_SECONDS`, así que cambios del dueño pueden tardar unos minutos. Si Google Sheets falla, el backend intenta usar los archivos locales del mismo `BUSINESS_SLUG`.

## Qué Puede Hacer El Bot

- Responder solo con datos del negocio.
- Responder en español por default.
- Mantener respuestas cortas para WhatsApp.
- Recopilar datos básicos de pedido, cita o lead.
- Decir que una persona debe confirmar pedidos finales, costos de envío, citas o detalles dudosos.

No debe inventar precios, horarios, disponibilidad, promociones, direcciones, costos de envío ni políticas. No debe decir que un pedido está confirmado a menos que después construyas un sistema real de confirmación.

## Controles De Costo

Configurados en `.env`:

- `MAX_MESSAGE_LENGTH`
- `MAX_MESSAGES_PER_MINUTE`
- `MAX_MESSAGES_PER_DAY`
- `MAX_MESSAGES_PER_MONTH`
- `MAX_AI_RESPONSES_PER_BUSINESS_PER_DAY`
- `MAX_AI_RESPONSES_PER_BUSINESS_PER_MONTH`
- `DUPLICATE_MESSAGE_TTL_MINUTES`

El MVP usa contadores en memoria. Está bien para demos y despliegues simples, pero para producción seria usa Redis o una base de datos.

## Qué Incluye El MVP

Incluye:

- Webhook de WhatsApp con Twilio.
- Archivos locales por negocio.
- Google Sheets como panel del dueño.
- Respuestas estáticas para reducir llamadas a OpenAI.
- Prompt controlado para OpenAI.
- Límites de abuso y costo en memoria.
- Docs de onboarding, ventas, precios y producción.

No incluye todavía:

- Dashboard admin.
- Base de datos.
- Guardado persistente de pedidos.
- Inbox humano.
- Pagos.
- Integraciones con CRM o calendario.
- Multi-sucursal.

## Antes De Venderlo A Clientes Reales

Haz esto primero:

- Usa un número real de WhatsApp en Twilio, no solo Sandbox.
- Activa validación de firma de Twilio.
- Cambia contadores en memoria por Redis o base de datos si importa uptime/límites reales.
- Configura límites de presupuesto en OpenAI.
- Configura alertas de gasto en Twilio.
- Agrega monitoreo de errores.
- Agrega aviso de privacidad si recolectas datos de clientes.
- Mantén archivos locales de fallback por cada cliente.

Docs útiles:

- [Arquitectura](docs/architecture.md)
- [Checklist de cliente](docs/client-setup-checklist.md)
- [Guía de Google Sheets](docs/google-sheets-admin-guide.md)
- [Guía de precios](docs/pricing-and-packages.md)
- [Pitch de venta](docs/sales-pitch.md)
- [Notas de producción](docs/production-notes.md)
