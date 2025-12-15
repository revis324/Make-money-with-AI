require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const chatService = require('./services/chatService');
const config = require('./config');

const app = express();
const server = http.createServer(app);

// Configure Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: config.corsOrigins,
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Store active conversations
const conversations = new Map();

// REST API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/config', (req, res) => {
  res.json({
    businessName: config.businessName,
    welcomeMessage: config.welcomeMessage
  });
});

// Socket.IO Connection Handler
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Initialize conversation for this socket
  conversations.set(socket.id, {
    history: [],
    startedAt: new Date()
  });

  // Send welcome message
  socket.emit('message', {
    type: 'bot',
    content: config.welcomeMessage,
    timestamp: new Date().toISOString()
  });

  // Handle incoming messages
  socket.on('message', async (data) => {
    const { content } = data;

    if (!content || typeof content !== 'string') {
      socket.emit('error', { message: 'Invalid message format' });
      return;
    }

    const conversation = conversations.get(socket.id);

    // Add user message to history
    conversation.history.push({
      role: 'user',
      content: content.trim()
    });

    // Emit typing indicator
    socket.emit('typing', { isTyping: true });

    try {
      // Get AI response
      const response = await chatService.getResponse(
        conversation.history,
        config
      );

      // Add assistant response to history
      conversation.history.push({
        role: 'assistant',
        content: response
      });

      // Trim history if it exceeds max length
      if (conversation.history.length > config.maxConversationHistory * 2) {
        conversation.history = conversation.history.slice(-config.maxConversationHistory * 2);
      }

      // Send response to client
      socket.emit('typing', { isTyping: false });
      socket.emit('message', {
        type: 'bot',
        content: response,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Error processing message:', error);
      socket.emit('typing', { isTyping: false });
      socket.emit('message', {
        type: 'bot',
        content: "I apologize, but I'm having trouble processing your request right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
        isError: true
      });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    conversations.delete(socket.id);
  });

  // Handle conversation reset
  socket.on('reset', () => {
    conversations.set(socket.id, {
      history: [],
      startedAt: new Date()
    });
    socket.emit('message', {
      type: 'bot',
      content: config.welcomeMessage,
      timestamp: new Date().toISOString()
    });
  });
});

// Serve the frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
const PORT = config.port;
server.listen(PORT, () => {
  console.log(`🚀 AI Chatbot server running on port ${PORT}`);
  console.log(`📱 Open http://localhost:${PORT} in your browser`);
  console.log(`🏢 Business: ${config.businessName}`);
});

module.exports = { app, server, io };
