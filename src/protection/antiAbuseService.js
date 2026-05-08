const config = require('../config');
const store = require('../store/memoryStore');
const { logger } = require('../logging/logger');
const { maskPhone } = require('../utils/phoneMask');
const { safeTrim } = require('../utils/safeText');
const {
  secondsUntilEndOfDay,
  secondsUntilEndOfMonth
} = require('../utils/dateUtils');

const BLOCKED_RESPONSES = {
  rateLimited: 'Has enviado varios mensajes muy rápido. Dame unos segundos e intenta de nuevo 😊',
  senderLimitReached: 'Por ahora llegamos al límite de mensajes automáticos para este chat. Te puede atender una persona del negocio 😊',
  businessLimitReached: 'El asistente automático llegó a su límite de uso. Te puede atender una persona del negocio 😊'
};

async function runIncomingMessageChecks(incomingMessage) {
  const messageCheck = validateMessageText(incomingMessage.body);
  if (!messageCheck.allowed) {
    return block(incomingMessage, messageCheck.reason, messageCheck.response);
  }

  if (isDuplicateMessage(incomingMessage.messageSid)) {
    return block(incomingMessage, 'duplicate_message', '', false);
  }

  const senderId = incomingMessage.from || 'unknown';

  if (isOverLimit({
    key: `sender:${senderId}:minute`,
    limit: config.limits.maxMessagesPerMinute,
    ttlSeconds: 60
  })) {
    return block(incomingMessage, 'rate_limited', BLOCKED_RESPONSES.rateLimited);
  }

  if (isOverLimit({
    key: `sender:${senderId}:day`,
    limit: config.limits.maxMessagesPerDay,
    ttlSeconds: secondsUntilEndOfDay()
  })) {
    return block(incomingMessage, 'sender_daily_limit_reached', BLOCKED_RESPONSES.senderLimitReached);
  }

  if (isOverLimit({
    key: `sender:${senderId}:month`,
    limit: config.limits.maxMessagesPerMonth,
    ttlSeconds: secondsUntilEndOfMonth()
  })) {
    return block(incomingMessage, 'sender_monthly_limit_reached', BLOCKED_RESPONSES.senderLimitReached);
  }

  return {
    allowed: true
  };
}

async function checkBusinessAiLimit(businessSlug) {
  const dayKey = `business:${businessSlug}:ai:day`;
  const dayCount = store.get(dayKey) || 0;
  if (dayCount >= config.limits.maxAiResponsesPerBusinessPerDay) {
    logger.warn('Business AI daily limit reached', {
      businessSlug,
      count: dayCount,
      limit: config.limits.maxAiResponsesPerBusinessPerDay
    });
    return {
      allowed: false,
      reason: 'business_daily_ai_limit_reached',
      response: BLOCKED_RESPONSES.businessLimitReached
    };
  }

  const monthKey = `business:${businessSlug}:ai:month`;
  const monthCount = store.get(monthKey) || 0;
  if (monthCount >= config.limits.maxAiResponsesPerBusinessPerMonth) {
    logger.warn('Business AI monthly limit reached', {
      businessSlug,
      count: monthCount,
      limit: config.limits.maxAiResponsesPerBusinessPerMonth
    });
    return {
      allowed: false,
      reason: 'business_monthly_ai_limit_reached',
      response: BLOCKED_RESPONSES.businessLimitReached
    };
  }

  return {
    allowed: true
  };
}

async function recordBusinessAiResponse(businessSlug) {
  store.increment(`business:${businessSlug}:ai:day`, {
    ttlSeconds: secondsUntilEndOfDay()
  });

  store.increment(`business:${businessSlug}:ai:month`, {
    ttlSeconds: secondsUntilEndOfMonth()
  });
}

function validateMessageText(message) {
  const text = safeTrim(message);

  if (!text) {
    return {
      allowed: false,
      reason: 'empty_message',
      response: 'Por ahora solo puedo responder mensajes de texto. Mándame tu pregunta escrita, porfa 😊'
    };
  }

  if (text.length > config.limits.maxMessageLength) {
    return {
      allowed: false,
      reason: 'message_too_long',
      response: 'Tu mensaje está algo largo. Mándame tu pregunta más corta, porfa 😊'
    };
  }

  return {
    allowed: true
  };
}

function isDuplicateMessage(messageSid) {
  if (!messageSid) {
    return false;
  }

  const key = `twilio:message:${messageSid}`;
  if (store.has(key)) {
    return true;
  }

  store.set(key, true, {
    ttlSeconds: config.limits.duplicateMessageTtlMinutes * 60
  });
  return false;
}

function isOverLimit({ key, limit, ttlSeconds }) {
  const count = store.increment(key, { ttlSeconds });
  return count > limit;
}

function block(incomingMessage, reason, response, shouldRespond = true) {
  logger.warn('Incoming WhatsApp message blocked', {
    reason,
    sender: maskPhone(incomingMessage.from),
    messageSid: incomingMessage.messageSid
  });

  return {
    allowed: false,
    reason,
    response,
    shouldRespond
  };
}

module.exports = {
  runIncomingMessageChecks,
  checkBusinessAiLimit,
  recordBusinessAiResponse,
  BLOCKED_RESPONSES
};
