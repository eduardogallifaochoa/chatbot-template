const config = require('../config');

const LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
};

function shouldLog(level) {
  const configured = LEVELS[config.logLevel] || LEVELS.info;
  return LEVELS[level] >= configured;
}

function redactValue(key, value) {
  const lowerKey = String(key).toLowerCase();
  if (
    lowerKey.includes('token') ||
    lowerKey.includes('secret') ||
    lowerKey.includes('apikey') ||
    lowerKey.includes('api_key') ||
    lowerKey.includes('privatekey') ||
    lowerKey.includes('private_key')
  ) {
    return '[redacted]';
  }
  return value;
}

function sanitizeMeta(meta = {}) {
  return Object.fromEntries(
    Object.entries(meta).map(([key, value]) => [key, redactValue(key, value)])
  );
}

function log(level, message, meta) {
  if (!shouldLog(level)) {
    return;
  }

  const entry = {
    level,
    time: new Date().toISOString(),
    message,
    ...(meta ? { meta: sanitizeMeta(meta) } : {})
  };

  const output = JSON.stringify(entry);
  if (level === 'error') {
    console.error(output);
    return;
  }
  if (level === 'warn') {
    console.warn(output);
    return;
  }
  console.log(output);
}

const logger = {
  debug: (message, meta) => log('debug', message, meta),
  info: (message, meta) => log('info', message, meta),
  warn: (message, meta) => log('warn', message, meta),
  error: (message, meta) => log('error', message, meta)
};

module.exports = {
  logger
};
