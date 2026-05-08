const express = require('express');
const { handleTwilioWebhook } = require('./channels/whatsapp/twilioWebhookController');

const app = express();

app.set('trust proxy', true);
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'whatsapp-business-ai-template'
  });
});

app.post('/whatsapp', handleTwilioWebhook);

module.exports = app;
