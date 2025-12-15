# AI Business Chatbot

A real-time AI chatbot for business applications, powered by OpenAI. Features WebSocket-based instant messaging, customizable business context, and an embeddable widget for any website.

## Features

- **Real-time Communication**: WebSocket-powered instant messaging using Socket.IO
- **AI-Powered Responses**: Integrates with OpenAI GPT models for intelligent conversations
- **Business Customization**: Configure business name, description, and custom knowledge base
- **Modern UI**: Clean, responsive chat interface with dark mode support
- **Embeddable Widget**: Add the chatbot to any website with a single script tag
- **Fallback Mode**: Works without API key for testing (basic keyword responses)
- **Conversation History**: Maintains context throughout the conversation

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file and add your settings:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required for AI responses
OPENAI_API_KEY=your_openai_api_key_here

# Customize for your business
BUSINESS_NAME=Your Business Name
BUSINESS_DESCRIPTION=A brief description of your business
WELCOME_MESSAGE=Hello! Welcome to our support chat. How can I help you today?
```

### 3. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### 4. Open the Chatbot

Visit `http://localhost:3000` in your browser.

## Configuration Options

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | - |
| `PORT` | Server port | 3000 |
| `BUSINESS_NAME` | Your business name | AI Assistant |
| `BUSINESS_DESCRIPTION` | Description for AI context | - |
| `WELCOME_MESSAGE` | Initial greeting message | Hello! How can I help you today? |
| `AI_MODEL` | OpenAI model to use | gpt-3.5-turbo |
| `AI_TEMPERATURE` | Response creativity (0-1) | 0.7 |
| `AI_MAX_TOKENS` | Max response length | 500 |
| `MAX_CONVERSATION_HISTORY` | Messages to remember | 20 |

## Embedding on Your Website

### Option 1: Widget Script (Recommended)

Add this script tag to any page where you want the chat widget:

```html
<script
  src="https://your-chatbot-server.com/widget.js"
  data-server="https://your-chatbot-server.com"
  data-position="bottom-right"
  data-primary-color="#2563eb">
</script>
```

**Widget Options:**
- `data-server`: URL of your chatbot server
- `data-position`: `bottom-right` or `bottom-left`
- `data-primary-color`: Brand color (hex)
- `data-button-size`: Toggle button size (default: 60px)
- `data-z-index`: CSS z-index (default: 9999)

### Option 2: iFrame Embed

```html
<iframe
  src="https://your-chatbot-server.com"
  width="400"
  height="600"
  style="border: none; border-radius: 16px;">
</iframe>
```

## Customizing the Knowledge Base

Edit `server/services/knowledgeBase.js` to add your business information:

```javascript
const { KnowledgeBase } = require('./services/knowledgeBase');

const kb = new KnowledgeBase();

// Add FAQs
kb.addFAQs([
  {
    question: "What are your business hours?",
    answer: "We're open Monday-Friday, 9 AM to 6 PM."
  }
]);

// Add products
kb.addProducts([
  {
    name: "Premium Plan",
    description: "Full access to all features",
    price: "$99/month"
  }
]);

// Add policies
kb.setPolicies({
  "Refund Policy": "30-day money-back guarantee",
  "Support": "24/7 email support"
});
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/config` | GET | Get public configuration |

## WebSocket Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `message` | `{ content: string }` | Send a message |
| `reset` | - | Reset conversation |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `message` | `{ type, content, timestamp }` | Receive a message |
| `typing` | `{ isTyping: boolean }` | Typing indicator |
| `error` | `{ message: string }` | Error notification |

## Deployment

### Deploy to Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app)

1. Connect your GitHub repository
2. Add environment variables
3. Deploy

### Deploy to Heroku

```bash
heroku create your-chatbot-name
heroku config:set OPENAI_API_KEY=your_key
heroku config:set BUSINESS_NAME="Your Business"
git push heroku main
```

### Deploy to DigitalOcean

1. Create a Droplet
2. Install Node.js
3. Clone repository
4. Setup PM2 for process management
5. Configure Nginx as reverse proxy

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Project Structure

```
├── server/
│   ├── index.js           # Express server & Socket.IO
│   ├── config.js          # Configuration management
│   └── services/
│       ├── chatService.js     # OpenAI integration
│       └── knowledgeBase.js   # Custom knowledge base
├── public/
│   ├── index.html         # Chat interface
│   ├── styles.css         # Styling
│   ├── chat.js            # Frontend logic
│   └── widget.js          # Embeddable widget
├── .env.example           # Environment template
├── package.json           # Dependencies
└── README.md              # Documentation
```

## Customization

### Styling

Edit `public/styles.css` to customize the appearance. Key CSS variables:

```css
:root {
  --primary-color: #2563eb;      /* Brand color */
  --user-message-bg: #2563eb;    /* User bubble color */
  --bot-message-bg: #f1f5f9;     /* Bot bubble color */
}
```

### System Prompt

Modify the AI's behavior by editing `getSystemPrompt()` in `server/config.js`.

## Security Considerations

- Never expose your OpenAI API key in client-side code
- Use HTTPS in production
- Implement rate limiting for production deployments
- Sanitize user inputs before processing
- Set appropriate CORS origins for production

## License

MIT License - feel free to use this for your business!

## Support

For issues and feature requests, please open a GitHub issue.
