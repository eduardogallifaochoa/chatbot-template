const { safeTrim } = require('../../utils/safeText');

function normalizeTwilioMessage(payload = {}) {
  return {
    channel: 'whatsapp',
    messageSid: safeTrim(payload.MessageSid || payload.SmsMessageSid),
    accountSid: safeTrim(payload.AccountSid),
    from: safeTrim(payload.From),
    to: safeTrim(payload.To),
    body: safeTrim(payload.Body),
    numMedia: Number.parseInt(payload.NumMedia || '0', 10) || 0,
    raw: payload
  };
}

module.exports = {
  normalizeTwilioMessage
};
