# Production Notes

Before selling this to real clients, review these points.

## Infrastructure

- Use Redis or a database instead of the memory store.
- Use a real Twilio WhatsApp sender, not only the Sandbox.
- Use HTTPS in every public webhook.
- Keep configuration in environment variables.
- Rotate secrets when needed.

## Security

- Enable `TWILIO_VALIDATE_SIGNATURE=true`.
- Never hardcode secrets.
- Never log API keys, Twilio auth tokens, or Google private keys.
- Mask customer phone numbers in logs.
- Keep customer data minimal.
- Avoid storing sensitive data unless the product truly needs it.
- Add admin authentication if a real panel is built later.

## Costs

- Set OpenAI project budget limits.
- Set Twilio spending alerts if possible.
- Keep static intent shortcuts active to reduce AI calls.
- Monitor per-business AI usage.

## Data

- Add backups for Google Sheets data.
- Keep a local fallback for every client.
- Validate business data before going live.
- Document who is allowed to edit the Google Sheet.

## Monitoring

- Add proper error monitoring.
- Alert when Google Sheets fails.
- Alert when OpenAI calls fail.
- Review logs for blocked reasons and repeated fallback answers.

## Privacy

- Add a privacy policy if collecting customer data.
- Explain what data is collected and why.
- Avoid storing full conversations in the MVP.
- If order or lead storage is added later, define retention rules.

## Future Improvements

- Redis-backed usage limits.
- Persistent order or lead storage.
- Human handoff inbox.
- Admin dashboard with authentication.
- Multi-business routing from one deployment.
- Basic reports for messages, top questions, and AI usage.
