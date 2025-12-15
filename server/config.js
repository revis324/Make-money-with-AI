module.exports = {
  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['*'],

  // OpenAI
  openaiApiKey: process.env.OPENAI_API_KEY,
  aiModel: process.env.AI_MODEL || 'gpt-3.5-turbo',
  aiTemperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
  aiMaxTokens: parseInt(process.env.AI_MAX_TOKENS) || 500,

  // Business
  businessName: process.env.BUSINESS_NAME || 'AI Assistant',
  businessDescription: process.env.BUSINESS_DESCRIPTION || 'A helpful AI assistant',
  welcomeMessage: process.env.WELCOME_MESSAGE || 'Hello! How can I help you today?',

  // Chat
  maxConversationHistory: parseInt(process.env.MAX_CONVERSATION_HISTORY) || 20,

  // System prompt for the AI
  getSystemPrompt: function() {
    return `You are a helpful, professional customer service AI assistant for ${this.businessName}.

About the business: ${this.businessDescription}

Your responsibilities:
- Answer customer questions professionally and helpfully
- Provide accurate information about products and services
- Help resolve customer issues and concerns
- Maintain a friendly, professional tone
- If you don't know something specific about the business, politely let the customer know and suggest they contact human support

Guidelines:
- Be concise but thorough in your responses
- Use proper grammar and punctuation
- Show empathy when customers express frustration
- Never make up information about specific products, prices, or policies
- If asked about something outside your knowledge, acknowledge it honestly`;
  }
};
