const config = require('../../config');
const { logger } = require('../../logging/logger');
const { maskPhone } = require('../../utils/phoneMask');
const { normalizeTwilioMessage } = require('./normalizeTwilioMessage');
const { sendTwiml } = require('./twilioResponse');
const { validateTwilioRequest } = require('./twilioSecurity');
const { UNKNOWN_FALLBACK } = require('../../ai/promptBuilder');
const { processIncomingMessage } = require('../../assistant/messagePipeline');

async function handleTwilioWebhook(req, res) {
  const incoming = normalizeTwilioMessage(req.body);
  const logContext = {
    sender: maskPhone(incoming.from),
    businessSlug: config.business.slug,
    messageSid: incoming.messageSid,
    messageLength: incoming.body.length
  };

  logger.info('Incoming WhatsApp message received', logContext);

  try {
    if (!validateTwilioRequest(req, config.twilio)) {
      logger.warn('Invalid Twilio signature', logContext);
      res.status(403).send('Forbidden');
      return;
    }

    const result = await processIncomingMessage(incoming, logContext);
    sendTwiml(res, result.response);
  } catch (error) {
    logger.error('Unhandled WhatsApp webhook error', {
      ...logContext,
      error: error.message
    });
    sendTwiml(res, UNKNOWN_FALLBACK);
  }
}

module.exports = {
  handleTwilioWebhook
};
