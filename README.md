# whatsapp-business-ai-template

Reusable WhatsApp AI assistant template for local businesses.

This project is meant to be simple to sell, set up, and maintain. Twilio receives WhatsApp messages, the backend loads business data, static shortcuts answer common questions when possible, and OpenAI is called only when needed.

This is not a full SaaS platform yet. There is no admin dashboard and no database in the MVP. For real clients, Google Sheets is the business owner's simple admin panel.

Spanish guide: [README.es.md](README.es.md)

## Quick Start

```bash
npm install
cp .env.example .env
npm run validate:business
npm run dev
```

Open:

```text
http://localhost:3000/health
```

The default `.env.example` placeholders let the server start. To test AI-powered replies, replace `OPENAI_API_KEY` and `OPENAI_MODEL`.

## Mental Model

Every incoming WhatsApp message follows this pipeline:

```text
Twilio webhook
  -> normalize WhatsApp message
  -> validate Twilio signature when enabled
  -> block abuse, duplicates, and limits
  -> load business data
  -> answer with static shortcut when possible
  -> call OpenAI only when needed
  -> return TwiML to Twilio
```

OpenAI is skipped for duplicate messages, long messages, rate limits, sender limits, business AI limits, static answers, and missing-data fallback.

## Business Workspace

Each business lives in one folder:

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

`setup/` contains business configuration and assistant rules.

`knowledge/` contains the information used to answer customers.

For real clients, the recommended workflow is Google Sheets. Local files are useful for demos, fallback data, and very simple clients.

Create a new business:

```bash
npm run create:business -- my-client-slug
```

Then set:

```env
BUSINESS_SLUG=my-client-slug
BUSINESS_DATA_SOURCE=local
```

## Where Does The Bot Run?

The bot should not run on the business owner's computer.

To sell this as a service, the backend should run 24/7 on a server or cloud platform, for example:

- Render
- Railway
- Fly.io
- DigitalOcean
- AWS
- Google Cloud
- A simple VPS

Real flow:

```text
Customer sends WhatsApp message
  -> Twilio receives it
  -> Twilio calls your public cloud backend
  -> Your backend responds
  -> Twilio sends the WhatsApp reply
```

The owner's computer can be off. The owner only opens Google Sheets when they need to update prices, hours, FAQs, promos, or availability.

You maintain:

- Cloud backend
- Environment variables
- Twilio
- OpenAI
- Google Sheets service account
- Logs and errors

The business owner maintains:

- Prices
- Menu/services
- FAQs
- Promos
- Hours
- Availability

## Architecture

```text
src/server.js                 Starts the server
src/app.js                    Express app and routes
src/config/                   Environment variables and usage limits
src/channels/whatsapp/        Twilio adapter
src/assistant/                Main assistant pipeline
src/protection/               Anti-abuse and cost controls
src/business/                 Local and Google Sheets data loading
src/ai/                       Static intents, prompt, and OpenAI call
src/store/                    In-memory counters for MVP
docs/                         Client, sales, and production docs
businesses/                   Editable business workspaces
```

Important separation:

- WhatsApp code only handles Twilio payloads.
- The assistant pipeline decides what reply to send.
- Business data loading is separate from AI prompting.
- Anti-abuse runs before any OpenAI call.

## Environment Variables

Copy `.env.example`:

```bash
cp .env.example .env
```

Replace before a real demo:

- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `BUSINESS_SLUG`

For a local smoke test, `BUSINESS_SLUG=starter-business` can stay as-is.

Replace when connecting Twilio:

- `TWILIO_AUTH_TOKEN`, required when `TWILIO_VALIDATE_SIGNATURE=true`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_WHATSAPP_FROM`

Replace only for Google Sheets mode:

- `GOOGLE_SHEETS_SPREADSHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_PRIVATE_KEY`

Local development:

```env
BUSINESS_SLUG=starter-business
BUSINESS_DATA_SOURCE=local
TWILIO_VALIDATE_SIGNATURE=false
```

Production:

```env
TWILIO_VALIDATE_SIGNATURE=true
```

## Run With Local Business Files

```bash
npm run dev
```

Validate the selected business:

```bash
npm run validate:business
```

This loads:

```text
businesses/{BUSINESS_SLUG}/setup/business_profile.json
businesses/{BUSINESS_SLUG}/setup/bot_rules.md
businesses/{BUSINESS_SLUG}/knowledge/menu.json
businesses/{BUSINESS_SLUG}/knowledge/faqs.md
```

## Connect Twilio Sandbox

Expose your local server:

```bash
ngrok http 3000
```

In Twilio WhatsApp Sandbox, set the inbound webhook to:

```text
https://YOUR_NGROK_URL/whatsapp
```

Use HTTP `POST`.

Test from WhatsApp:

- `Hola, ¿tienen menú?`
- `¿A qué hora cierran?`
- `¿Aceptan tarjeta?`
- `¿Tienen entrega a domicilio?`
- `Quiero hacer un pedido`

## Google Sheets Admin Panel

This is the recommended mode for real clients. The business owner does not touch code.

Set:

```env
BUSINESS_DATA_SOURCE=google_sheets
GOOGLE_SHEETS_SPREADSHEET_ID=replace_me
GOOGLE_SERVICE_ACCOUNT_EMAIL=replace_me
GOOGLE_PRIVATE_KEY=replace_me
GOOGLE_SHEETS_CACHE_SECONDS=300
```

Share the spreadsheet with the service account email.

Required tabs:

- `Business_Info`
- `Menu`
- `FAQs`
- `Promos`
- `Rules`

Required columns:

```text
Business_Info: Field | Value
Menu: Category | Item | Description | Price | Available | Notes
FAQs: Question | Answer | Active
Promos: PromoName | Description | Active | StartDate | EndDate
Rules: Rule | Value
```

Recommended `Business_Info` fields:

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

Use `YES` and `NO` for `Available` and `Active`.

Google Sheets data is cached for `GOOGLE_SHEETS_CACHE_SECONDS`, so owner edits may take a few minutes to appear. If Google Sheets fails, the backend tries the local fallback files for the same `BUSINESS_SLUG`.

## Bot Behavior

The bot can:

- Answer only from business data.
- Reply in Spanish by default.
- Keep WhatsApp replies short.
- Collect basic order, appointment, or lead information.
- Say a human must confirm final orders, delivery fees, appointments, or unclear details.

The bot must not invent prices, hours, availability, promos, addresses, delivery fees, or policies. It must not say an order is confirmed unless you build a real confirmation system later.

## Cost Controls

Configured in `.env`:

- `MAX_MESSAGE_LENGTH`
- `MAX_MESSAGES_PER_MINUTE`
- `MAX_MESSAGES_PER_DAY`
- `MAX_MESSAGES_PER_MONTH`
- `MAX_AI_RESPONSES_PER_BUSINESS_PER_DAY`
- `MAX_AI_RESPONSES_PER_BUSINESS_PER_MONTH`
- `DUPLICATE_MESSAGE_TTL_MINUTES`

The MVP uses in-memory counters. That is fine for demos and simple deployments, but use Redis or a database for serious production use.

## MVP Scope

Included:

- WhatsApp webhook through Twilio.
- Local business files.
- Google Sheets owner admin mode.
- Static shortcuts to reduce OpenAI calls.
- Controlled OpenAI prompt.
- In-memory abuse and cost limits.
- Client onboarding, sales, pricing, and production docs.

Not included yet:

- Admin dashboard.
- Database.
- Persistent order storage.
- Human inbox.
- Payments.
- CRM or calendar integrations.
- Multi-branch routing.

## Before Selling To Real Clients

Do this first:

- Use a real Twilio WhatsApp sender, not only Sandbox.
- Enable Twilio signature validation.
- Replace in-memory counters with Redis or a database if uptime and reliable limits matter.
- Set OpenAI budget limits.
- Set Twilio spending alerts.
- Add error monitoring.
- Add a privacy policy if collecting customer data.
- Keep local fallback files for every client.

Useful docs:

- [Architecture](docs/architecture.md)
- [Client checklist](docs/client-setup-checklist.md)
- [Google Sheets admin guide](docs/google-sheets-admin-guide.md)
- [Pricing guide](docs/pricing-and-packages.md)
- [Sales pitch](docs/sales-pitch.md)
- [Production notes](docs/production-notes.md)
