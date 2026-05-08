const OpenAI = require('openai');
const config = require('../config');

let client;

function getOpenAIClient() {
  if (!client) {
    client = new OpenAI({
      apiKey: config.openai.apiKey
    });
  }
  return client;
}

module.exports = {
  getOpenAIClient
};
