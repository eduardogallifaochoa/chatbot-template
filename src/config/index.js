const { readEnv, readBoolean, readInteger, isMissingSecret } = require('./env');
const limits = require('./limits');

const config = {
  port: readInteger('PORT', 3000),
  nodeEnv: readEnv('NODE_ENV', 'development'),
  logLevel: readEnv('LOG_LEVEL', 'info'),
  openai: {
    apiKey: readEnv('OPENAI_API_KEY'),
    model: readEnv('OPENAI_MODEL'),
    maxOutputTokens: 180
  },
  business: {
    slug: readEnv('BUSINESS_SLUG', 'starter-business'),
    dataSource: readEnv('BUSINESS_DATA_SOURCE', 'local')
  },
  twilio: {
    accountSid: readEnv('TWILIO_ACCOUNT_SID'),
    authToken: readEnv('TWILIO_AUTH_TOKEN'),
    whatsappFrom: readEnv('TWILIO_WHATSAPP_FROM', 'whatsapp:+14155238886'),
    validateSignature: readBoolean('TWILIO_VALIDATE_SIGNATURE', false)
  },
  google: {
    spreadsheetId: readEnv('GOOGLE_SHEETS_SPREADSHEET_ID'),
    serviceAccountEmail: readEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL'),
    privateKey: readEnv('GOOGLE_PRIVATE_KEY'),
    cacheSeconds: readInteger('GOOGLE_SHEETS_CACHE_SECONDS', 300)
  },
  limits
};

function isOpenAiConfigured() {
  return !isMissingSecret(config.openai.apiKey) && !isMissingSecret(config.openai.model);
}

function validateRuntimeConfig() {
  const missing = [];
  const allowedSources = ['local', 'google_sheets'];

  if (!allowedSources.includes(config.business.dataSource)) {
    throw new Error(`BUSINESS_DATA_SOURCE must be one of: ${allowedSources.join(', ')}`);
  }

  if (config.twilio.validateSignature && isMissingSecret(config.twilio.authToken)) {
    missing.push('TWILIO_AUTH_TOKEN');
  }

  if (config.business.dataSource === 'google_sheets') {
    if (isMissingSecret(config.google.spreadsheetId)) {
      missing.push('GOOGLE_SHEETS_SPREADSHEET_ID');
    }
    if (isMissingSecret(config.google.serviceAccountEmail)) {
      missing.push('GOOGLE_SERVICE_ACCOUNT_EMAIL');
    }
    if (isMissingSecret(config.google.privateKey)) {
      missing.push('GOOGLE_PRIVATE_KEY');
    }
  }

  if (missing.length > 0) {
    throw new Error(`Missing or placeholder environment variables: ${missing.join(', ')}`);
  }
}

module.exports = {
  ...config,
  isOpenAiConfigured,
  validateRuntimeConfig
};
