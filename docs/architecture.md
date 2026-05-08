# Architecture

This project is a reusable WhatsApp AI assistant template for local businesses. It is intentionally simple: Twilio handles WhatsApp delivery, Express handles webhooks, business data comes from local files or Google Sheets, and OpenAI is only called when needed.

## High-Level Diagram

```text
WhatsApp User
  -> Twilio Webhook
  -> Express App
  -> Anti-Abuse Layer
  -> Business Data Provider
  -> Static Intent Router
  -> OpenAI Service
  -> TwiML Response
  -> WhatsApp User
```

## Message Pipeline

1. Twilio sends an incoming WhatsApp webhook to `POST /whatsapp`.
2. The payload is normalized into one internal message shape.
3. Twilio request signature is validated when enabled.
4. `src/assistant/messagePipeline.js` runs the assistant pipeline.
5. Anti-abuse checks run before business data and OpenAI.
6. Business data is loaded from local files or Google Sheets.
7. Business data is normalized and validated.
8. Static intent shortcuts answer high-confidence common questions.
9. If static shortcuts cannot answer, the prompt builder creates a controlled business prompt.
10. OpenAI generates a short Spanish WhatsApp-style answer.
11. The app returns TwiML to Twilio.
12. Logs include useful metadata, masked phone numbers, blocked reasons, and whether OpenAI was called.

## Folder Responsibilities

`src/channels/whatsapp/` contains Twilio and WhatsApp-specific code only. It normalizes Twilio payloads, validates signatures, and returns TwiML.

`src/assistant/` contains the main message pipeline. This is the best place to understand the order of operations.

`src/protection/` contains message length checks, duplicate message checks, rate limits, sender usage limits, and business AI usage limits. These checks are intentionally consolidated in one service so the MVP is easier to follow.

`src/business/` loads business data from local files or Google Sheets, then normalizes and validates it.

Local business files are organized as one workspace per client:

```text
businesses/{BUSINESS_SLUG}/
  START_HERE.md
  setup/
    business_profile.json
    bot_rules.md
  knowledge/
    menu.json
    faqs.md
```

`setup/` contains business configuration and assistant rules. `knowledge/` contains the information used to answer customers.

`src/ai/` contains the OpenAI client, AI service, prompt builder, and static intent router.

`src/google/` contains the Google Sheets API client.

`src/store/` contains the MVP in-memory store and the store interface for future Redis or database replacement.

`src/logging/` contains a small logger that avoids exposing secrets or full phone numbers.

## Why Google Sheets Is The Admin Panel

Local businesses usually understand spreadsheets faster than custom dashboards. Google Sheets lets the owner update prices, availability, FAQs, promos, and basic business data without asking the developer for every small change.

This keeps the product easy to sell and maintain while avoiding the cost and complexity of a full admin panel in version one.

## Why Anti-Abuse Happens Before OpenAI

OpenAI calls cost money. Duplicate messages, spam bursts, oversized messages, and usage-limit violations should be blocked before any AI request is made.

This protects the developer and the client from unexpected costs.

## Why Twilio Logic Is Separate From Business Logic

Twilio should only be a channel. The business assistant should not depend on WhatsApp-specific payloads internally.

This makes the project easier to maintain and easier to extend later.

## Adding Another Channel Later

To add another channel, create a new folder under `src/channels/`, for example:

```text
src/channels/webchat/
```

The new channel should:

- Normalize incoming messages into the same internal shape.
- Call the same protection, business data, static intent, and AI services.
- Format the response for its own channel.

The AI and business modules should not need to know whether the user came from WhatsApp, web chat, Instagram, or another channel.

## Adding Redis Or A Database Later

Replace `src/store/memoryStore.js` with a module that implements the interface in `src/store/storeInterface.md`.

Redis is the easiest next step because counters and TTLs map directly to Redis commands.

A database makes sense when you also need durable order history, leads, reports, or multi-business analytics.
