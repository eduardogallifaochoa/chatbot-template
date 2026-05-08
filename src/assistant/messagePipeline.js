const config = require('../config');
const { logger } = require('../logging/logger');
const {
  runIncomingMessageChecks,
  checkBusinessAiLimit,
  recordBusinessAiResponse
} = require('../protection/antiAbuseService');
const { loadBusinessData } = require('../business/businessDataProvider');
const { routeStaticIntent } = require('../ai/staticIntentRouter');
const { generateBusinessReply } = require('../ai/aiService');
const { UNKNOWN_FALLBACK } = require('../ai/promptBuilder');

async function processIncomingMessage(incoming, logContext) {
  const protectionResult = await runIncomingMessageChecks(incoming);
  if (!protectionResult.allowed) {
    logger.info('OpenAI skipped', {
      ...logContext,
      reason: protectionResult.reason
    });

    return {
      response: protectionResult.shouldRespond === false ? '' : protectionResult.response
    };
  }

  const businessData = await safelyLoadBusinessData(logContext);
  if (!businessData || !businessData.isUsable) {
    return {
      response: UNKNOWN_FALLBACK
    };
  }

  const staticResult = routeStaticIntent(incoming.body, businessData);
  if (staticResult.matched) {
    logger.info('Static intent response used', {
      ...logContext,
      intent: staticResult.intent,
      openaiCalled: false
    });

    return {
      response: staticResult.response
    };
  }

  if (!config.isOpenAiConfigured()) {
    logger.warn('OpenAI skipped because it is not configured', {
      ...logContext,
      openaiCalled: false,
      reason: 'openai_not_configured'
    });

    return {
      response: UNKNOWN_FALLBACK
    };
  }

  const businessAiLimit = await checkBusinessAiLimit(config.business.slug);
  if (!businessAiLimit.allowed) {
    logger.info('OpenAI skipped', {
      ...logContext,
      reason: businessAiLimit.reason
    });

    return {
      response: businessAiLimit.response
    };
  }

  return generateAiResponse(incoming, businessData, logContext);
}

async function safelyLoadBusinessData(logContext) {
  try {
    const businessData = await loadBusinessData();
    if (!businessData.isUsable) {
      logger.warn('Business data is missing required profile information', logContext);
    }
    return businessData;
  } catch (error) {
    logger.error('Business data could not be loaded', {
      ...logContext,
      error: error.message
    });
    return null;
  }
}

async function generateAiResponse(incoming, businessData, logContext) {
  try {
    const response = await generateBusinessReply({
      userMessage: incoming.body,
      businessData
    });

    await recordBusinessAiResponse(config.business.slug);

    logger.info('OpenAI response generated', {
      ...logContext,
      openaiCalled: true
    });

    return {
      response
    };
  } catch (error) {
    logger.error('OpenAI response failed', {
      ...logContext,
      openaiCalled: true,
      error: error.message
    });

    return {
      response: UNKNOWN_FALLBACK
    };
  }
}

module.exports = {
  processIncomingMessage
};
