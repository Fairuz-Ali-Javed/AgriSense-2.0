/**
 * AgriSense — AI Agronomist Chatbot Page
 *
 * Interactive full-screen conversation with AI Agronomist:
 *  - Real-time Q&A on fertilizer schedules, pest control, crop rotation, and soil improvement.
 *  - Quick suggestion prompt chips.
 */

import { on, qs, setHTML } from '../utils/dom.js';

export function render() {
  return `
    <div class="chatbot-page" id="chatbot-page">

      <div class="card chatbot-header-card">
        <div class="chatbot-header-badge">
          <i data-lucide="bot"></i>
          <span>LLM Agri-Intelligence</span>
        </div>
        <h1 class="chatbot-page-title">AgriSense AI Agronomist</h1>
        <p class="chatbot-page-desc">Ask agronomy questions in natural language. Powered by real-time IoT soil sensor telemetry and ICAR agricultural guidelines.</p>
      </div>

      <div class="card chatbot-main-card">
        <!-- Messages Area -->
        <div class="chatbot-messages-scroll" id="chatbot-page-messages">
          <!-- Bot Welcome -->
          <div class="chat-msg chat-msg--bot">
            <div class="chat-avatar">
              <i data-lucide="bot"></i>
            </div>
            <div class="chat-bubble">
              <p>Namaste Divyansh! 🙏 I am your AI Agronomist. Based on your current soil readings (pH: 6.8, N: 56 kg/ha, Moisture: 23%), how can I help optimize your wheat crop today?</p>
              <span class="chat-timestamp">10:30 AM</span>
            </div>
          </div>
        </div>

        <!-- Quick chips -->
        <div class="chatbot-quick-chips" id="chatbot-quick-chips">
          <button type="button" class="chat-chip" data-query="What is the ideal fertilizer schedule for Wheat with N: 56 kg/ha?">🌾 Wheat Fertilizer Schedule</button>
          <button type="button" class="chat-chip" data-query="How to treat Yellow Rust on wheat leaves?">🛡️ Yellow Rust Treatment</button>
          <button type="button" class="chat-chip" data-query="When should I start the next irrigation for Plot 3?">💧 Irrigation Recommendation</button>
          <button type="button" class="chat-chip" data-query="What are the current mandi rates for Wheat in Kanpur?">📈 Kanpur Mandi Rates</button>
        </div>

        <!-- Input Box -->
        <form class="chatbot-input-row" id="chatbot-page-form">
          <input
            type="text"
            id="chatbot-page-input"
            class="chatbot-text-input"
            placeholder="Type your farming question here..."
            autocomplete="off"
          >
          <button type="submit" class="chatbot-submit-btn" id="chatbot-send-btn" aria-label="Send message">
            <i data-lucide="send"></i>
          </button>
        </form>
      </div>

    </div>`;
}

export function init(container) {
  const form      = qs('#chatbot-page-form', container);
  const input     = qs('#chatbot-page-input', container);
  const scrollBox = qs('#chatbot-page-messages', container);
  const chips     = container.querySelectorAll('.chat-chip');

  const BOT_RESPONSES = {
    'wheat': 'For Wheat in loamy soil with current Nitrogen at 56 kg/ha, apply 1 bag Urea (45kg) per acre during the first crown root irrigation (CRI stage, 21 days after sowing). Ensure phosphorus is maintained at 40 kg/ha.',
    'rust': 'For Yellow Rust control, immediately spray Propiconazole 25% EC (Tilt) @ 1ml/L of water. Repeat spray after 15 days if stripe pustules persist. Avoid excess urea application.',
    'irrigation': 'With your current soil moisture at 23%, soil moisture is within the optimal range (20-30%). Schedule your next light irrigation in 4-5 days depending on evapotranspiration.',
    'mandi': 'Today, Wheat is trading at ₹2,125/Quintal in Kanpur Mandi (▲ +2.5%). Demand is strong across regional hubs.',
    'default': 'Based on your farm profile and soil metrics (pH 6.8, Moisture 23%), ensure proper weed management and apply balanced NPK nutrients according to ICAR recommendations.',
  };

  function addMessage(text, isUser = false) {
    if (!scrollBox) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msgEl = document.createElement('div');
    msgEl.className = `chat-msg ${isUser ? 'chat-msg--user' : 'chat-msg--bot'}`;
    msgEl.innerHTML = `
      <div class="chat-avatar">
        <i data-lucide="${isUser ? 'user' : 'bot'}"></i>
      </div>
      <div class="chat-bubble">
        <p>${text}</p>
        <span class="chat-timestamp">${time}</span>
      </div>
    `;
    scrollBox.appendChild(msgEl);
    scrollBox.scrollTop = scrollBox.scrollHeight;
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function handleSend(q) {
    if (!q) return;
    addMessage(q, true);
    if (input) input.value = '';

    setTimeout(() => {
      const lower = q.toLowerCase();
      let reply = BOT_RESPONSES['default'];
      if (lower.includes('wheat') || lower.includes('fertilizer')) reply = BOT_RESPONSES['wheat'];
      else if (lower.includes('rust') || lower.includes('disease')) reply = BOT_RESPONSES['rust'];
      else if (lower.includes('irrigation') || lower.includes('water')) reply = BOT_RESPONSES['irrigation'];
      else if (lower.includes('mandi') || lower.includes('rate') || lower.includes('price')) reply = BOT_RESPONSES['mandi'];

      addMessage(reply, false);
    }, 600);
  }

  if (form && input) {
    on(form, 'submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (q) handleSend(q);
    });
  }

  chips.forEach((chip) => {
    on(chip, 'click', () => {
      const q = chip.getAttribute('data-query');
      if (q) handleSend(q);
    });
  });
}
