const OpenAI = require('openai');

let openaiClient = null;

/**
 * Initialize the OpenAI client
 */
function getOpenAIClient(apiKey) {
  if (!openaiClient && apiKey) {
    openaiClient = new OpenAI({
      apiKey: apiKey
    });
  }
  return openaiClient;
}

/**
 * Get AI response for a conversation
 * @param {Array} conversationHistory - Array of message objects with role and content
 * @param {Object} config - Configuration object
 * @returns {Promise<string>} - AI response text
 */
async function getResponse(conversationHistory, config) {
  const client = getOpenAIClient(config.openaiApiKey);

  if (!client) {
    // Fallback response when API key is not configured
    return getFallbackResponse(conversationHistory);
  }

  try {
    const messages = [
      {
        role: 'system',
        content: config.getSystemPrompt()
      },
      ...conversationHistory
    ];

    const completion = await client.chat.completions.create({
      model: config.aiModel,
      messages: messages,
      temperature: config.aiTemperature,
      max_tokens: config.aiMaxTokens
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API Error:', error.message);

    if (error.status === 401) {
      throw new Error('Invalid API key');
    } else if (error.status === 429) {
      throw new Error('Rate limit exceeded');
    } else if (error.status === 500) {
      throw new Error('OpenAI service unavailable');
    }

    throw error;
  }
}

/**
 * Fallback responses when OpenAI is not available
 * Useful for testing without an API key
 */
function getFallbackResponse(conversationHistory) {
  const lastMessage = conversationHistory[conversationHistory.length - 1];
  const userMessage = lastMessage?.content?.toLowerCase() || '';

  // Simple keyword-based responses for demo/testing
  const responses = {
    hello: "Hello! Welcome to our business. How can I assist you today?",
    hi: "Hi there! How can I help you?",
    help: "I'm here to help! You can ask me about our products, services, pricing, or any other questions you might have.",
    price: "For specific pricing information, I'd recommend checking our website or contacting our sales team directly. Is there a particular product or service you're interested in?",
    hours: "Our business hours vary by location. Could you tell me which location you're interested in?",
    contact: "You can reach us via email or phone. Would you like me to provide our contact details?",
    thanks: "You're welcome! Is there anything else I can help you with?",
    bye: "Goodbye! Thank you for chatting with us. Have a great day!",
    default: "Thank you for your message. I'm a demo chatbot running without an AI API key configured. To enable full AI responses, please add your OpenAI API key to the .env file. In the meantime, I can respond to basic keywords like 'hello', 'help', 'price', 'hours', 'contact', etc."
  };

  // Check for matching keywords
  for (const [keyword, response] of Object.entries(responses)) {
    if (keyword !== 'default' && userMessage.includes(keyword)) {
      return response;
    }
  }

  return responses.default;
}

/**
 * Validate that the configuration is correct
 */
function validateConfig(config) {
  const issues = [];

  if (!config.openaiApiKey) {
    issues.push('OPENAI_API_KEY is not set - using fallback responses');
  }

  if (!config.businessName) {
    issues.push('BUSINESS_NAME is not set');
  }

  return {
    isValid: issues.length === 0,
    issues
  };
}

module.exports = {
  getResponse,
  getFallbackResponse,
  validateConfig
};
