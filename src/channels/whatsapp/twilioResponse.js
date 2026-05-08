const twilio = require('twilio');

function buildTwimlResponse(message) {
  const response = new twilio.twiml.MessagingResponse();
  if (message && String(message).trim()) {
    response.message(message);
  }
  return response.toString();
}

function sendTwiml(res, message) {
  res.type('text/xml');
  res.status(200).send(buildTwimlResponse(message));
}

module.exports = {
  buildTwimlResponse,
  sendTwiml
};
