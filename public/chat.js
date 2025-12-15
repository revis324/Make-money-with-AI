/**
 * AI Business Chatbot - Frontend JavaScript
 */

class ChatBot {
  constructor() {
    // DOM Elements
    this.messagesContainer = document.getElementById('chatMessages');
    this.typingIndicator = document.getElementById('typingIndicator');
    this.messageInput = document.getElementById('messageInput');
    this.chatForm = document.getElementById('chatForm');
    this.sendBtn = document.getElementById('sendBtn');
    this.resetBtn = document.getElementById('resetBtn');
    this.businessNameEl = document.getElementById('businessName');
    this.statusEl = document.getElementById('status');

    // Socket connection
    this.socket = null;
    this.isConnected = false;

    // Initialize
    this.init();
  }

  async init() {
    // Fetch configuration
    await this.fetchConfig();

    // Connect to socket
    this.connectSocket();

    // Setup event listeners
    this.setupEventListeners();
  }

  async fetchConfig() {
    try {
      const response = await fetch('/api/config');
      const config = await response.json();

      if (config.businessName) {
        this.businessNameEl.textContent = config.businessName;
        document.title = `${config.businessName} - Chat`;
      }
    } catch (error) {
      console.error('Failed to fetch config:', error);
    }
  }

  connectSocket() {
    this.socket = io({
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    // Connection events
    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.isConnected = true;
      this.updateStatus('Online', true);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
      this.isConnected = false;
      this.updateStatus('Offline', false);
    });

    this.socket.on('connect_error', () => {
      this.updateStatus('Connection Error', false);
    });

    // Message events
    this.socket.on('message', (data) => {
      this.addMessage(data.content, data.type, data.isError);
    });

    // Typing indicator
    this.socket.on('typing', (data) => {
      if (data.isTyping) {
        this.showTyping();
      } else {
        this.hideTyping();
      }
    });

    // Error handling
    this.socket.on('error', (data) => {
      console.error('Socket error:', data.message);
      this.addMessage(data.message, 'bot', true);
    });
  }

  setupEventListeners() {
    // Form submission
    this.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.sendMessage();
    });

    // Reset button
    this.resetBtn.addEventListener('click', () => {
      this.resetConversation();
    });

    // Enter key handling
    this.messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Auto-resize input (optional)
    this.messageInput.addEventListener('input', () => {
      this.sendBtn.disabled = this.messageInput.value.trim() === '';
    });
  }

  sendMessage() {
    const content = this.messageInput.value.trim();

    if (!content || !this.isConnected) {
      return;
    }

    // Add user message to UI
    this.addMessage(content, 'user');

    // Send to server
    this.socket.emit('message', { content });

    // Clear input
    this.messageInput.value = '';
    this.sendBtn.disabled = true;
  }

  addMessage(content, type, isError = false) {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${type}${isError ? ' error' : ''}`;

    // Format message content (basic markdown support)
    const formattedContent = this.formatMessage(content);

    // Create message HTML
    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

    messageEl.innerHTML = `
      <div class="message-content">${formattedContent}</div>
      <span class="message-time">${time}</span>
    `;

    // Hide typing indicator if showing
    this.hideTyping();

    // Add to container
    this.messagesContainer.appendChild(messageEl);

    // Scroll to bottom
    this.scrollToBottom();
  }

  formatMessage(content) {
    // Basic markdown formatting
    let formatted = content
      // Escape HTML
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Code
      .replace(/`(.*?)`/g, '<code>$1</code>')
      // Line breaks
      .replace(/\n/g, '<br>');

    return formatted;
  }

  showTyping() {
    this.typingIndicator.classList.add('active');
    this.scrollToBottom();
  }

  hideTyping() {
    this.typingIndicator.classList.remove('active');
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  updateStatus(text, isOnline) {
    const statusDot = this.statusEl.querySelector('.status-dot');
    this.statusEl.innerHTML = `
      <span class="status-dot" style="background: ${isOnline ? '#22c55e' : '#ef4444'}"></span>
      ${text}
    `;
  }

  resetConversation() {
    // Clear messages from UI
    this.messagesContainer.innerHTML = '';

    // Send reset event to server
    if (this.socket && this.isConnected) {
      this.socket.emit('reset');
    }
  }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.chatBot = new ChatBot();
});

/**
 * Embeddable Widget Functionality
 * Use this if you want to embed the chat as a floating widget on another website
 */
class ChatWidget {
  constructor(options = {}) {
    this.options = {
      serverUrl: options.serverUrl || window.location.origin,
      position: options.position || 'bottom-right',
      primaryColor: options.primaryColor || '#2563eb',
      ...options
    };
  }

  static embed(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error('Container not found:', containerId);
      return;
    }

    // Create iframe
    const iframe = document.createElement('iframe');
    iframe.src = options.serverUrl || window.location.origin;
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.style.borderRadius = '16px';

    container.appendChild(iframe);
  }
}

// Expose widget for embedding
window.ChatWidget = ChatWidget;
