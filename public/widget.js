/**
 * AI Chatbot Embeddable Widget
 *
 * Include this script on any website to add the chatbot as a floating widget.
 *
 * Usage:
 * <script src="https://your-chatbot-server.com/widget.js"
 *         data-server="https://your-chatbot-server.com"
 *         data-position="bottom-right"
 *         data-primary-color="#2563eb">
 * </script>
 */

(function() {
  'use strict';

  // Get configuration from script tag
  const currentScript = document.currentScript;
  const config = {
    serverUrl: currentScript?.getAttribute('data-server') || window.location.origin,
    position: currentScript?.getAttribute('data-position') || 'bottom-right',
    primaryColor: currentScript?.getAttribute('data-primary-color') || '#2563eb',
    buttonSize: currentScript?.getAttribute('data-button-size') || '60px',
    zIndex: currentScript?.getAttribute('data-z-index') || '9999'
  };

  // Styles for the widget
  const styles = `
    .ai-chatbot-widget-container {
      position: fixed;
      z-index: ${config.zIndex};
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .ai-chatbot-widget-container.bottom-right {
      bottom: 20px;
      right: 20px;
    }

    .ai-chatbot-widget-container.bottom-left {
      bottom: 20px;
      left: 20px;
    }

    .ai-chatbot-widget-button {
      width: ${config.buttonSize};
      height: ${config.buttonSize};
      border-radius: 50%;
      background: ${config.primaryColor};
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .ai-chatbot-widget-button:hover {
      transform: scale(1.05);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    }

    .ai-chatbot-widget-button svg {
      width: 28px;
      height: 28px;
      color: white;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
    }

    .ai-chatbot-widget-iframe-container {
      display: none;
      position: absolute;
      bottom: 70px;
      width: 380px;
      height: 550px;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .ai-chatbot-widget-container.bottom-right .ai-chatbot-widget-iframe-container {
      right: 0;
    }

    .ai-chatbot-widget-container.bottom-left .ai-chatbot-widget-iframe-container {
      left: 0;
    }

    .ai-chatbot-widget-iframe-container.open {
      display: block;
      animation: slideUp 0.3s ease;
    }

    .ai-chatbot-widget-iframe {
      width: 100%;
      height: 100%;
      border: none;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 420px) {
      .ai-chatbot-widget-iframe-container {
        width: calc(100vw - 40px);
        height: 70vh;
        bottom: 80px;
      }
    }
  `;

  // Create widget HTML
  function createWidget() {
    // Add styles
    const styleEl = document.createElement('style');
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);

    // Create container
    const container = document.createElement('div');
    container.className = `ai-chatbot-widget-container ${config.position}`;

    // Create iframe container
    const iframeContainer = document.createElement('div');
    iframeContainer.className = 'ai-chatbot-widget-iframe-container';

    // Create iframe
    const iframe = document.createElement('iframe');
    iframe.className = 'ai-chatbot-widget-iframe';
    iframe.src = config.serverUrl;
    iframe.title = 'AI Chat Assistant';

    iframeContainer.appendChild(iframe);

    // Create toggle button
    const button = document.createElement('button');
    button.className = 'ai-chatbot-widget-button';
    button.setAttribute('aria-label', 'Open chat');
    button.innerHTML = `
      <svg class="chat-icon" viewBox="0 0 24 24">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <svg class="close-icon" viewBox="0 0 24 24" style="display: none;">
        <path d="M18 6L6 18M6 6l12 12"/>
      </svg>
    `;

    // Toggle functionality
    let isOpen = false;
    button.addEventListener('click', () => {
      isOpen = !isOpen;
      iframeContainer.classList.toggle('open', isOpen);

      const chatIcon = button.querySelector('.chat-icon');
      const closeIcon = button.querySelector('.close-icon');

      if (isOpen) {
        chatIcon.style.display = 'none';
        closeIcon.style.display = 'block';
        button.setAttribute('aria-label', 'Close chat');
      } else {
        chatIcon.style.display = 'block';
        closeIcon.style.display = 'none';
        button.setAttribute('aria-label', 'Open chat');
      }
    });

    // Assemble widget
    container.appendChild(iframeContainer);
    container.appendChild(button);
    document.body.appendChild(container);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
