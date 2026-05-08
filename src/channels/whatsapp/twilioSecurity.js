const twilio = require('twilio');

function getPublicRequestUrl(req) {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const protocol = Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto || req.protocol;
  return `${protocol}://${req.get('host')}${req.originalUrl}`;
}

function validateTwilioRequest(req, twilioConfig) {
  if (!twilioConfig.validateSignature) {
    return true;
  }

  const signature = req.headers['x-twilio-signature'];
  if (!signature) {
    return false;
  }

  const url = getPublicRequestUrl(req);
  return twilio.validateRequest(twilioConfig.authToken, signature, url, req.body);
}

module.exports = {
  validateTwilioRequest,
  getPublicRequestUrl
};
