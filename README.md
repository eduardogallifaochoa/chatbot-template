# whatsapp-business-ai-template

A reusable WhatsApp AI assistant starter kit for local businesses.

Use it when you want to sell a practical WhatsApp assistant that answers repetitive questions from real business data: menu, prices, hours, address, payment methods, delivery rules, FAQs, promos, and basic order/lead/cita collection.

This is intentionally not a full SaaS platform. There is no dashboard and no database in the MVP. Google Sheets is the simple admin panel.

## Fast Setup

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

With the default `.env.example` placeholders, the server can start and static answers like menu, hours, address, payment methods, and delivery can work. To test AI-powered answers, replace `OPENAI_API_KEY` and `OPENAI_MODEL` first.

## The Mental Model

Every WhatsApp message goes through one simple pipeline:

```text
Twilio webhook
  -> normalize WhatsApp message
  -> validate Twilio signature when enabled
  -> block abuse and duplicates
  -> load business data
  -> answer with static shortcut when possible
  -> call OpenAI only when needed
  -> return TwiML to Twilio
```

OpenAI is skipped for duplicate messages, long messages, rate limits, sender limits, business AI limits, static menu/hours/location/payment/delivery answers, and missing business data fallback.

## Files You Will Edit Most

For a local-file demo or a simple client:

```text
businesses/starter-business/business_profile.json
businesses/starter-business/menu.json
businesses/starter-business/faqs.md
businesses/starter-business/business_rules.md
.env
```

For a new client:

```bash
npm run create:business -- my-client-slug
```

Then set:

```env
BUSINESS_SLUG=my-client-slug
BUSINESS_DATA_SOURCE=local
```

## Architecture

```text
src/server.js                 Starts the server
src/app.js                    Express app and routes
src/config/                   Environment variables and usage limits
src/channels/whatsapp/        Twilio adapter only
src/assistant/                Main message pipeline
src/protection/               Anti-abuse and cost-control checks
src/business/                 Local and Google Sheets business data
src/ai/                       Static intents, prompt, and OpenAI call
src/store/                    In-memory counters for MVP
docs/                         Client and sales docs
businesses/                   Business data examples and templates
```

The important separation is:

- WhatsApp code receives and returns Twilio-specific payloads.
- The assistant pipeline decides what answer should be sent.
- Business data loading is separate from AI prompting.
- Anti-abuse runs before any OpenAI call.

## Environment Variables

Copy `.env.example`:

```bash
cp .env.example .env
```

Replace these before a real demo:

- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `BUSINESS_SLUG`

For a quick local smoke test, `BUSINESS_SLUG=starter-business` can stay as-is. `OPENAI_API_KEY` and `OPENAI_MODEL` are only required when the message cannot be answered by a static shortcut and the app needs OpenAI.

Replace these when connecting Twilio:

- `TWILIO_AUTH_TOKEN`, required when `TWILIO_VALIDATE_SIGNATURE=true`
- `TWILIO_ACCOUNT_SID`, useful for your Twilio project reference
- `TWILIO_WHATSAPP_FROM`, your Twilio WhatsApp sender or Sandbox sender

Replace these only for Google Sheets mode:

- `GOOGLE_SHEETS_SPREADSHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_PRIVATE_KEY`

For local development:

```env
BUSINESS_SLUG=starter-business
BUSINESS_DATA_SOURCE=local
TWILIO_VALIDATE_SIGNATURE=false
```

For production:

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
businesses/{BUSINESS_SLUG}/business_profile.json
businesses/{BUSINESS_SLUG}/menu.json
businesses/{BUSINESS_SLUG}/faqs.md
businesses/{BUSINESS_SLUG}/business_rules.md
```

## Connect Twilio Sandbox

Expose your local server:

```bash
ngrok http 3000
```

In Twilio WhatsApp Sandbox settings, set the inbound webhook to:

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

## Use Google Sheets As The Admin Panel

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

Google Sheets data is cached for `GOOGLE_SHEETS_CACHE_SECONDS`, so client edits may take a few minutes to appear. If Sheets fails, the app tries the local files for the same `BUSINESS_SLUG`.

## What The Bot Is Allowed To Do

- Answer using only business data.
- Reply in Spanish by default.
- Keep WhatsApp answers short.
- Collect basic order, cita, or lead info.
- Say a human must confirm final orders, delivery fees, citas, or unclear details.

It must not invent prices, schedules, availability, promotions, addresses, delivery fees, or policies. It must not say an order is confirmed unless you build a real confirmation system later.

## Cost Controls

Configured in `.env`:

- `MAX_MESSAGE_LENGTH`
- `MAX_MESSAGES_PER_MINUTE`
- `MAX_MESSAGES_PER_DAY`
- `MAX_MESSAGES_PER_MONTH`
- `MAX_AI_RESPONSES_PER_BUSINESS_PER_DAY`
- `MAX_AI_RESPONSES_PER_BUSINESS_PER_MONTH`
- `DUPLICATE_MESSAGE_TTL_MINUTES`

The MVP uses in-memory counters. That is fine for demos and one-process deployments, but use Redis or a database before serious production use.

## What Is MVP

Included:

- WhatsApp webhook through Twilio.
- Local business files.
- Google Sheets admin mode.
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
- Replace in-memory counters with Redis or a database if uptime and limits matter.
- Set OpenAI budget limits.
- Set Twilio spending alerts.
- Add error monitoring.
- Add a privacy policy if collecting customer data.
- Keep local fallback files for every client.

Helpful docs:

- [Architecture](docs/architecture.md)
- [Client checklist](docs/client-setup-checklist.md)
- [Google Sheets admin guide](docs/google-sheets-admin-guide.md)
- [Pricing guide](docs/pricing-and-packages.md)
- [Sales pitch](docs/sales-pitch.md)
- [Production notes](docs/production-notes.md)
