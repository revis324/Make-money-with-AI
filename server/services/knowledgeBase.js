/**
 * Knowledge Base Service
 *
 * This service allows you to add custom knowledge to the chatbot
 * such as FAQs, product information, pricing, etc.
 */

class KnowledgeBase {
  constructor() {
    this.knowledge = new Map();
    this.faqs = [];
    this.products = [];
    this.policies = {};
  }

  /**
   * Add FAQ entries
   * @param {Array} faqs - Array of { question, answer } objects
   */
  addFAQs(faqs) {
    this.faqs = [...this.faqs, ...faqs];
  }

  /**
   * Add product information
   * @param {Array} products - Array of product objects
   */
  addProducts(products) {
    this.products = [...this.products, ...products];
  }

  /**
   * Set business policies
   * @param {Object} policies - Object containing policy information
   */
  setPolicies(policies) {
    this.policies = { ...this.policies, ...policies };
  }

  /**
   * Add custom knowledge entry
   * @param {string} key - Unique identifier
   * @param {any} value - Knowledge content
   */
  addKnowledge(key, value) {
    this.knowledge.set(key, value);
  }

  /**
   * Generate knowledge context for AI prompt
   * @returns {string} - Formatted knowledge string
   */
  getKnowledgeContext() {
    let context = '';

    // Add FAQs
    if (this.faqs.length > 0) {
      context += '\n\nFrequently Asked Questions:\n';
      this.faqs.forEach((faq, index) => {
        context += `${index + 1}. Q: ${faq.question}\n   A: ${faq.answer}\n`;
      });
    }

    // Add products
    if (this.products.length > 0) {
      context += '\n\nProducts/Services:\n';
      this.products.forEach(product => {
        context += `- ${product.name}: ${product.description}`;
        if (product.price) context += ` (Price: ${product.price})`;
        context += '\n';
      });
    }

    // Add policies
    if (Object.keys(this.policies).length > 0) {
      context += '\n\nBusiness Policies:\n';
      for (const [policy, details] of Object.entries(this.policies)) {
        context += `- ${policy}: ${details}\n`;
      }
    }

    // Add custom knowledge
    if (this.knowledge.size > 0) {
      context += '\n\nAdditional Information:\n';
      for (const [key, value] of this.knowledge) {
        context += `- ${key}: ${JSON.stringify(value)}\n`;
      }
    }

    return context;
  }

  /**
   * Search for relevant knowledge based on query
   * @param {string} query - User query
   * @returns {Array} - Relevant knowledge items
   */
  search(query) {
    const queryLower = query.toLowerCase();
    const results = [];

    // Search FAQs
    this.faqs.forEach(faq => {
      if (faq.question.toLowerCase().includes(queryLower) ||
          faq.answer.toLowerCase().includes(queryLower)) {
        results.push({ type: 'faq', ...faq });
      }
    });

    // Search products
    this.products.forEach(product => {
      if (product.name.toLowerCase().includes(queryLower) ||
          product.description.toLowerCase().includes(queryLower)) {
        results.push({ type: 'product', ...product });
      }
    });

    return results;
  }
}

// Example usage and default knowledge base
const defaultKnowledgeBase = new KnowledgeBase();

// Add example FAQs (customize these for your business)
defaultKnowledgeBase.addFAQs([
  {
    question: "What are your business hours?",
    answer: "We are open Monday to Friday, 9 AM to 6 PM EST."
  },
  {
    question: "How can I contact support?",
    answer: "You can reach our support team via email at support@yourbusiness.com or call us at 1-800-XXX-XXXX."
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 30-day money-back guarantee on all our products. Simply contact us within 30 days of purchase for a full refund."
  },
  {
    question: "Do you offer international shipping?",
    answer: "Yes, we ship to most countries worldwide. Shipping times and costs vary by location."
  }
]);

// Add example policies
defaultKnowledgeBase.setPolicies({
  "Refund Policy": "Full refund within 30 days of purchase",
  "Privacy Policy": "We never share customer data with third parties",
  "Shipping": "Free shipping on orders over $50"
});

module.exports = {
  KnowledgeBase,
  defaultKnowledgeBase
};
