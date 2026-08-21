
import { on, qs } from '../utils/dom.js';
import { t } from '../utils/i18n.js';
import { sendAgentChat } from '../services/agentService.js';

export function render() {
  return `
    <div class="chatbot-page" id="chatbot-page">

      <div class="card chatbot-header-card">
        <div class="chatbot-header-badge">
          <i data-lucide="bot"></i>
          <span>Multi-Agent LangGraph Intelligence</span>
        </div>
        <h1 class="chatbot-page-title">${t('chatbotTitle')}</h1>
        <p class="chatbot-page-desc">${t('chatbotDesc')}</p>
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
              <p>Namaste! 🙏 I am your AI Agronomist Multi-Agent Assistant. I am connected with specialized sub-agents for weather forecasts, mandi prices, government schemes, and YouTube video tutorials. How can I help with your crops today?</p>
              <span class="chat-timestamp">Just now</span>
            </div>
          </div>
        </div>

        <!-- Quick chips -->
        <div class="chatbot-quick-chips" id="chatbot-quick-chips">
          <button type="button" class="chat-chip" data-query="What is the ideal fertilizer schedule for Wheat?">🌾 Wheat Fertilizer Schedule</button>
          <button type="button" class="chat-chip" data-query="What are the current mandi rates for Wheat in Kanpur?">📈 Kanpur Mandi Rates</button>
          <button type="button" class="chat-chip" data-query="What is the weather forecast and irrigation recommendation for Kanpur?">🌤 Kanpur Weather & Irrigation</button>
          <button type="button" class="chat-chip" data-query="Show me government schemes and YouTube guides for growing Wheat.">🏛 Schemes & Video Guides</button>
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

  function addMessage(contentHtml, isUser = false) {
    if (!scrollBox) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msgEl = document.createElement('div');
    msgEl.className = `chat-msg ${isUser ? 'chat-msg--user' : 'chat-msg--bot'}`;
    msgEl.innerHTML = `
      <div class="chat-avatar">
        <i data-lucide="${isUser ? 'user' : 'bot'}"></i>
      </div>
      <div class="chat-bubble">
        ${isUser ? `<p>${escapeHtml(contentHtml)}</p>` : contentHtml}
        <span class="chat-timestamp">${time}</span>
      </div>
    `;
    scrollBox.appendChild(msgEl);
    scrollBox.scrollTop = scrollBox.scrollHeight;
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function addTypingIndicator() {
    if (!scrollBox) return null;
    const indicatorEl = document.createElement('div');
    indicatorEl.className = 'chat-msg chat-msg--bot chat-typing-indicator';
    indicatorEl.id = 'chat-typing-indicator';
    indicatorEl.innerHTML = `
      <div class="chat-avatar"><i data-lucide="bot"></i></div>
      <div class="chat-bubble" style="font-style: italic; opacity: 0.8;">
        <span>🤖 Supervisor Agent routing sub-agents (weather, price, gov schemes, youtube)...</span>
      </div>
    `;
    scrollBox.appendChild(indicatorEl);
    scrollBox.scrollTop = scrollBox.scrollHeight;
    if (typeof lucide !== 'undefined') lucide.createIcons();
    return indicatorEl;
  }

  function removeTypingIndicator() {
    const indicator = qs('#chat-typing-indicator', scrollBox);
    if (indicator) indicator.remove();
  }

  let threadId = sessionStorage.getItem('agrisense_chat_thread');
  if (!threadId) {
    threadId = 'session_' + Math.random().toString(36).substring(2, 10);
    sessionStorage.setItem('agrisense_chat_thread', threadId);
  }

  async function handleSend(q) {
    if (!q) return;
    addMessage(q, true);
    if (input) input.value = '';

    const typingEl = addTypingIndicator();

    try {

      let queryCrop = 'Wheat';

      const knownCrops = ['wheat', 'rice', 'gram', 'chana', 'chickpea', 'maize', 'potato', 'tomato', 'cotton', 'mustard', 'papaya', 'lentil', 'sugarcane'];
      const qLower = q.toLowerCase();
      for (let c of knownCrops) {
        if (qLower.includes(c)) {
          queryCrop = c === 'chana' || c === 'chickpea' ? 'Gram' : (c.charAt(0).toUpperCase() + c.slice(1));
          break;
        }
      }

      const response = await sendAgentChat({
        message: q,
        location: 'Kanpur',
        crop: queryCrop,
        threadId,
      });

      removeTypingIndicator();

      const botContent = buildAgentResponseHtml(response);
      addMessage(botContent, false);
    } catch (err) {
      removeTypingIndicator();
      addMessage(`<p>Error communicating with agent: ${err.message}</p>`, false);
    }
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

  const pendingQuery = sessionStorage.getItem('agrisense_pending_chat');
  if (pendingQuery) {
    sessionStorage.removeItem('agrisense_pending_chat');
    setTimeout(() => {
      handleSend(pendingQuery);
    }, 200);
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function parseMarkdownTable(text) {
  const lines = text.split('\n');
  let result = [];
  let inTable = false;
  let tableBuffer = [];

  const flushTable = () => {
    if (tableBuffer.length >= 2) {
      const headers = tableBuffer[0].split('|').map(c => c.trim()).filter(Boolean);
      const rows = tableBuffer.slice(2);

      let ths = headers.map(h => `<th style="border: 1px solid var(--color-border, #334155); padding: 8px 12px; background: rgba(255,255,255,0.06); text-align: left; font-weight: 700; font-size: 0.86rem; color: var(--color-brand, #2D8B4E);">${h}</th>`).join('');
      let trs = rows.map(r => {
        const cells = r.split('|').map(c => c.trim()).slice(1, -1);
        if (cells.length === 0) return '';
        const tds = cells.map(c => `<td style="border: 1px solid var(--color-border, #334155); padding: 8px 12px; font-size: 0.85rem; line-height: 1.5;">${c}</td>`).join('');
        return `<tr>${tds}</tr>`;
      }).filter(Boolean).join('');

      result.push(`<div style="overflow-x: auto; margin: 12px 0 16px;"><table style="width: 100%; border-collapse: collapse; background: var(--color-bg-card, #0f172a); border-radius: 8px; border: 1px solid var(--color-border, #334155); font-size: 0.88rem;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`);
    } else {
      result.push(...tableBuffer);
    }
    tableBuffer = [];
  };

  for (let line of lines) {
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      inTable = true;
      tableBuffer.push(line);
    } else {
      if (inTable) {
        flushTable();
        inTable = false;
      }
      result.push(line);
    }
  }
  if (inTable) flushTable();
  return result.join('\n');
}

function buildAgentResponseHtml(res) {
  let html = '';

  if (res.supervisor_reasoning) {
    html += `<div style="background: rgba(45,139,78,0.08); border: 1px solid rgba(45,139,78,0.2); border-left: 4px solid var(--color-primary, #2D8B4E); padding: 8px 12px; margin-bottom: 12px; border-radius: 8px; font-size: 0.85rem; color: var(--color-text-primary, #1e293b);">
      <span style="font-weight: 600; color: var(--color-primary, #2D8B4E);">🤖 Supervisor Strategy:</span> ${escapeHtml(res.supervisor_reasoning)}
    </div>`;
  }

  let replyText = res.reply || res.final_report || 'No answer provided.';

  const s1Match = replyText.match(/(###?\s*1[.\s]+QUICK|\bQUICK SNAPSHOT\b|\|\s*ITEM\s*\||\|\s*Item\s*\|)/i);
  if (s1Match) {
    const sub = replyText.substring(0, s1Match.index);
    let lastHdr = sub.lastIndexOf('\n## ');
    if (lastHdr === -1) lastHdr = sub.lastIndexOf('\n# ');
    if (lastHdr !== -1) {
      replyText = replyText.substring(lastHdr).trim();
    } else {
      replyText = "## 📋 Final Advisory Report\n\n" + replyText.substring(s1Match.index).trim();
    }
  }

  replyText = replyText.replace(/^\*Section\s*(\d+):\s*(.*?)\*$/gim, '### Section $1: $2');

  const tableParsedText = parseMarkdownTable(replyText);

  let formattedReply = tableParsedText
    .replace(/^### (.*$)/gim, '<h4 style="margin: 14px 0 6px; font-size: 1rem; font-weight: 700; color: var(--color-primary, #2D8B4E);">$1</h4>')
    .replace(/^## (.*$)/gim, '<h3 style="margin: 16px 0 8px; font-size: 1.1rem; font-weight: 700;">$1</h3>')
    .replace(/^> (.*$)/gim, '<blockquote style="border-left: 3px solid var(--color-brand, #2D8B4E); padding: 6px 12px; margin: 10px 0; background: rgba(45,139,78,0.05); font-size: 0.88rem;">$1</blockquote>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color: #1976d2; font-weight: 600; text-decoration: underline;">$1</a>')
    .replace(/^\* (.*$)/gim, '<li style="margin-bottom: 4px;">$1</li>')
    .replace(/^- (.*$)/gim, '<li style="margin-bottom: 4px;">$1</li>')
    .replace(/\n\n/g, '<br/><br/>');

  html += `<div style="line-height: 1.6; font-size: 0.93rem; color: var(--color-text-primary, #334155);">${formattedReply}</div>`;

  if (res.show_youtube && Array.isArray(res.youtube_results) && res.youtube_results.length > 0) {
    html += `<div style="margin-top: 14px; padding: 10px 12px; background: rgba(211,47,47,0.04); border: 1px solid rgba(211,47,47,0.15); border-radius: 8px;">
      <strong style="font-size: 0.88rem; color: #d32f2f; display: block; margin-bottom: 6px;">🎥 Recommended Video Tutorials:</strong>
      <ul style="margin: 0; padding-left: 18px; font-size: 0.85rem; color: #334155;">`;
    res.youtube_results.forEach((v) => {
      html += `<li style="margin-bottom: 4px;"><a href="${v.url}" target="_blank" rel="noopener" style="color: #1976d2; font-weight: 600; text-decoration: none;">${escapeHtml(v.title)}</a> ${v.channel ? `<span style="opacity: 0.75;">— ${escapeHtml(v.channel)}</span>` : ''}</li>`;
    });
    html += `</ul></div>`;
  }

  if (res.show_gov_links && Array.isArray(res.gov_links) && res.gov_links.length > 0) {
    html += `<div style="margin-top: 10px; padding: 10px 12px; background: rgba(46,125,50,0.04); border: 1px solid rgba(46,125,50,0.15); border-radius: 8px;">
      <strong style="font-size: 0.88rem; color: #2e7d32; display: block; margin-bottom: 6px;">🏛 Government Schemes & Portals:</strong>
      <ul style="margin: 0; padding-left: 18px; font-size: 0.85rem; color: #334155;">`;
    res.gov_links.forEach((g) => {
      html += `<li style="margin-bottom: 4px;"><a href="${g.url}" target="_blank" rel="noopener" style="color: #1976d2; font-weight: 600; text-decoration: none;">${escapeHtml(g.name)}</a></li>`;
    });
    html += `</ul></div>`;
  }

  return html;
}

