/**
 * AgriSense — AIChatbot Component (Right Rail)
 *
 * AI chatbot interface with suggested question chips and an input field.
 *
 * API:
 *   render(data)    → HTML string
 *   init(container) → Attaches chip fill and question submit handlers
 *
 * Data contract:
 *   data.suggestions  string[] — list of recommended question prompts
 */

import { on, qs, qsa } from '../utils/dom.js';

/* ── Private: render helpers ─────────────────────────────── */

/**
 * @param {string} question
 * @returns {string}
 */
function renderChip(question) {
  return `<button class="ai-chatbot-chip" data-question="${question}">${question}</button>`;
}

/* ── Public: render ───────────────────────────────────────── */

/**
 * @param {{
 *   suggestions?: string[],
 * }} [data]
 * @returns {string}
 */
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
      <div class="ai-chatbot-header">
        <span class="ai-chatbot-icon" aria-hidden="true">
          <i data-lucide="bot"></i>
        </span>
        <h2 class="ai-chatbot-title">AI Chatbot</h2>
      </div>

      <!-- Description -->
      <p class="ai-chatbot-desc">Ask me anything about farming...</p>

      <!-- Suggested Question Chips -->
      <div class="ai-chatbot-chips">
        ${suggestions.map(renderChip).join('')}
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

/* ── Public: init ─────────────────────────────────────────── */

/**
 * @param {HTMLElement} container
 */
export function init(container) {
  const input = qs('#chatbot-input', container);
  const sendBtn = qs('#chatbot-send-btn', container);
  const chips = qsa('.ai-chatbot-chip', container);

  if (!input) return;

  // Chip click: fill input with question text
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

    console.log('[AIChatbot] Question asked:', question);
    input.value = '';
  };

  // Send button click
  if (sendBtn) {
    on(sendBtn, 'click', handleSend);
  }

  // Enter key on input
  on(input, 'keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  });
}
