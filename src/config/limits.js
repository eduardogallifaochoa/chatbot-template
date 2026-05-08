const { readInteger } = require('./env');

module.exports = {
  maxMessageLength: readInteger('MAX_MESSAGE_LENGTH', 500),
  maxMessagesPerMinute: readInteger('MAX_MESSAGES_PER_MINUTE', 10),
  maxMessagesPerDay: readInteger('MAX_MESSAGES_PER_DAY', 50),
  maxMessagesPerMonth: readInteger('MAX_MESSAGES_PER_MONTH', 1000),
  maxAiResponsesPerBusinessPerDay: readInteger('MAX_AI_RESPONSES_PER_BUSINESS_PER_DAY', 300),
  maxAiResponsesPerBusinessPerMonth: readInteger('MAX_AI_RESPONSES_PER_BUSINESS_PER_MONTH', 1000),
  duplicateMessageTtlMinutes: readInteger('DUPLICATE_MESSAGE_TTL_MINUTES', 60)
};
