
import { on, qs, qsa } from '../utils/dom.js';

export function render(data = {}) {
  const {
    suggestions = [
      'Best fertilizer for wheat?',
      'How to control leaf rust?',
    ],
  } = data;

  return `
    <div class="card ai-chatbot" id="ai-chatbot-mount">

      <!-- Header -->
      <div class="ai-chatbot-header" style="cursor: pointer;" onclick="window.location.hash='#/ai-chatbot'">
        <span class="ai-chatbot-icon" aria-hidden="true">
          <i data-lucide="bot"></i>
        </span>
        <h2 class="ai-chatbot-title">AI Chatbot</h2>
      </div>

      <!-- Description -->
      <p class="ai-chatbot-desc">Ask multi-agent agronomist anything...</p>

      <!-- Suggested Question Chips -->
      <div class="ai-chatbot-chips">
        ${suggestions.map(q => `<button class="ai-chatbot-chip" data-question="${q}">${q}</button>`).join('')}
      </div>

      <!-- Input Row -->
      <div class="ai-chatbot-input-row">
        <input
          type="text"
          class="ai-chatbot-input"
          id="chatbot-input"
          placeholder="Type your question..."
          autocomplete="off"
          spellcheck="false"
        >
        <button class="ai-chatbot-send-btn" id="chatbot-send-btn" aria-label="Send question">
          <i data-lucide="send" aria-hidden="true"></i>
        </button>
      </div>

    </div>`;
}

export function init(container) {
  const input = qs('#chatbot-input', container);
  const sendBtn = qs('#chatbot-send-btn', container);
  const chips = qsa('.ai-chatbot-chip', container);

  if (!input) return;

  chips.forEach((chip) => {
    on(chip, 'click', () => {
      const question = chip.getAttribute('data-question') ?? chip.textContent.trim();
      input.value = question;
      input.focus();
    });
  });

  const handleSend = () => {
    const question = input.value.trim();
    if (!question) return;

    sessionStorage.setItem('agrisense_pending_chat', question);
    window.location.hash = '#/ai-chatbot';
    input.value = '';
  };

  if (sendBtn) {
    on(sendBtn, 'click', handleSend);
  }

  on(input, 'keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  });
}
