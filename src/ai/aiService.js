const config = require('../config');
const { logger } = require('../logging/logger');
const { getOpenAIClient } = require('./openaiClient');
const { buildSystemPrompt, UNKNOWN_FALLBACK } = require('./promptBuilder');

async function generateBusinessReply({ userMessage, businessData }) {
  if (!config.isOpenAiConfigured()) {
    throw new Error('OpenAI is not configured. Set OPENAI_API_KEY and OPENAI_MODEL in .env.');
  }

  const client = getOpenAIClient();
  const systemPrompt = buildSystemPrompt(businessData);

  const response = await client.responses.create({
    model: config.openai.model,
    instructions: systemPrompt,
    input: [
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: userMessage
          }
        ]
      }
    ],
    max_output_tokens: config.openai.maxOutputTokens
  });

  const text = extractResponseText(response);
  if (!text) {
    logger.warn('OpenAI returned an empty response', {
      businessSlug: businessData.slug
    });
    return UNKNOWN_FALLBACK;
  }

  return text;
}

function extractResponseText(response) {
  if (response.output_text) {
    return response.output_text.trim();
  }

  const chunks = [];
  for (const item of response.output || []) {
    for (const content of item.content || []) {
      if (content.type === 'output_text' && content.text) {
        chunks.push(content.text);
      }
    }
  }
  return chunks.join('\n').trim();
}

module.exports = {
  generateBusinessReply
};
