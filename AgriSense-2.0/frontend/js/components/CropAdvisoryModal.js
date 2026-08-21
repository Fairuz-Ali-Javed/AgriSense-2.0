
import { fetchAgentAdvisory } from '../services/agentService.js';
import { qs, on } from '../utils/dom.js';

let _modalBackdrop = null;

export function render() {
  return `
    <div class="crop-advisory-backdrop" id="crop-advisory-backdrop" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.82); z-index: 1200; align-items: center; justify-content: center; padding: 20px;">
      <div class="crop-advisory-container" style="background: #0b0f19; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; width: 100%; max-width: 1150px; max-height: 90vh; display: flex; overflow: hidden; box-shadow: 0 25px 60px rgba(0,0,0,0.6); color: #e2e8f0; font-family: system-ui, -apple-system, sans-serif;">

        <!-- Left Sidebar: Farmer Details -->
        <div style="width: 260px; min-width: 220px; background: #111625; border-right: 1px solid rgba(255,255,255,0.08); padding: 24px 18px; display: flex; flex-direction: column; gap: 20px; flex-shrink: 0;">
          <h3 style="font-size: 15px; font-weight: 700; color: #fff; margin: 0;">Farmer Details</h3>

          <div>
            <label style="font-size: 11px; color: #94a3b8; font-weight: 600; display: block; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;">Your Location (District/City)</label>
            <input type="text" id="advisory-modal-location" value="kanpur" readonly style="width: 100%; background: #1a202c; border: 1px solid #334155; border-radius: 6px; padding: 8px 12px; color: #fff; font-size: 13px;">
          </div>

          <div>
            <label style="font-size: 11px; color: #94a3b8; font-weight: 600; display: block; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px;">Crop Name</label>
            <input type="text" id="advisory-modal-crop" value="wheat" readonly style="width: 100%; background: #1a202c; border: 1px solid #334155; border-radius: 6px; padding: 8px 12px; color: #fff; font-size: 13px;">
          </div>

          <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); padding: 12px; border-radius: 6px;">
            <p style="font-size: 11px; color: #64748b; margin: 0; line-height: 1.5;">
              🤖 Multi-Agent LangGraph advisory generated using real-time soil telemetry &amp; Mandi prices.
            </p>
          </div>

          <div style="margin-top: auto; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08);">
            <button id="crop-advisory-close-btn" style="width: 100%; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); color: #fff; padding: 10px 14px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600; transition: background 0.2s;">
              Close Report
            </button>
          </div>
        </div>

        <!-- Right Main Panel: Final Advisory Report -->
        <div style="flex: 1; padding: 28px 32px; overflow-y: auto; background: #0b0f19;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 12px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 12px; background: rgba(45,139,78,0.2); color: #4ade80; border: 1px solid rgba(45,139,78,0.4); padding: 4px 12px; border-radius: 12px; font-weight: 600;">
                🌱 AgriSense AI Agronomist Report
              </span>
            </div>
            <button id="crop-advisory-x-close" style="background: none; border: none; color: #94a3b8; font-size: 22px; cursor: pointer; padding: 0 4px;">✕</button>
          </div>

          <div id="crop-advisory-content" style="color: #cbd5e1;">
            <div style="text-align: center; padding: 50px 20px; color: #94a3b8;">
              <div style="font-size: 28px; margin-bottom: 12px;">🌱</div>
              <p style="font-size: 14px;">Loading Multi-Agent Advisory Report...</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

function parseAdvisoryMarkdown(md) {
  if (!md) return '';

  const s1Match = md.match(/(###?\s*1[.\s]+QUICK|\bQUICK SNAPSHOT\b|\|\s*ITEM\s*\||\|\s*Item\s*\|)/i);
  if (s1Match) {
    const sub = md.substring(0, s1Match.index);
    let lastHdr = sub.lastIndexOf('\n## ');
    if (lastHdr === -1) lastHdr = sub.lastIndexOf('\n# ');
    if (lastHdr !== -1) {
      md = md.substring(lastHdr).trim();
    } else {
      md = "## 📋 Final Advisory Report\n\n" + md.substring(s1Match.index).trim();
    }
  }

  md = md.replace(/^\*Section\s*(\d+):\s*(.*?)\*$/gim, '### Section $1: $2');

  let lines = md.split('\n');
  let result = [];
  let inTable = false;
  let tableRows = [];

  function flushTable() {
    if (tableRows.length >= 2) {
      const headers = tableRows[0].split('|').map(c => c.trim()).filter(Boolean);
      const rows = tableRows.slice(2);

      let ths = headers.map(h => `<th style="border: 1px solid rgba(255,255,255,0.12); padding: 12px 16px; background: rgba(30, 41, 59, 0.85); text-align: left; font-weight: 700; font-size: 13px; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.5px;">${h}</th>`).join('');
      let trs = rows.map((r, i) => {
        const cells = r.split('|').map(c => c.trim()).slice(1, -1);
        if (cells.length === 0) return '';
        const bg = i % 2 === 0 ? 'background: rgba(15, 23, 42, 0.6);' : 'background: rgba(30, 41, 59, 0.3);';
        const tds = cells.map(c => `<td style="border: 1px solid rgba(255,255,255,0.08); padding: 12px 16px; font-size: 13.5px; color: #e2e8f0; line-height: 1.6;">${c}</td>`).join('');
        return `<tr style="${bg}">${tds}</tr>`;
      }).filter(Boolean).join('');

      result.push(`<div style="overflow-x: auto; margin: 18px 0 28px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 10px 25px rgba(0,0,0,0.3);"><table style="width: 100%; border-collapse: collapse; background: #0f172a; font-size: 13.5px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`);
    }
    tableRows = [];
  }

  for (let line of lines) {
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      inTable = true;
      tableRows.push(line);
    } else {
      if (inTable) {
        flushTable();
        inTable = false;
      }
      result.push(line);
    }
  }
  if (inTable) flushTable();

  let html = result.join('\n')
    .replace(/^# (.*$)/gim, '<h1 style="font-size: 22px; font-weight: 800; color: #f8fafc; margin: 20px 0 14px; padding-bottom: 10px; border-bottom: 2px solid #3b82f6;">$1</h1>')
    .replace(/^## (.*$)/gim, '<h2 style="font-size: 18px; font-weight: 800; color: #38bdf8; margin: 26px 0 12px; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.12); display: flex; align-items: center; gap: 8px;">$1</h2>')
    .replace(/^### (.*$)/gim, '<h3 style="font-size: 15px; font-weight: 700; color: #4ade80; margin: 22px 0 10px;">$1</h3>')
    .replace(/^> (.*$)/gim, '<blockquote style="border-left: 4px solid #38bdf8; padding: 12px 18px; margin: 16px 0; background: rgba(56, 189, 248, 0.08); border-radius: 0 8px 8px 0; font-size: 13.5px; color: #e0f2fe; line-height: 1.6;">$1</blockquote>')
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color: #f8fafc; font-weight: 600;">$1</strong>')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color: #60a5fa; text-decoration: underline; font-weight: 500; padding: 2px 4px; border-radius: 4px; background: rgba(96, 165, 250, 0.1);">$1</a>')
    .replace(/^\* (.*$)/gim, '<li style="margin-bottom: 8px; color: #cbd5e1; line-height: 1.6;">$1</li>')
    .replace(/^- (.*$)/gim, '<li style="margin-bottom: 8px; color: #cbd5e1; line-height: 1.6;">$1</li>')
    .replace(/\n\n/g, '<br/><br/>');

  return html;
}

export function init(modalEl) {
  _modalBackdrop = modalEl;

  const closeBtn = qs('#crop-advisory-close-btn', modalEl);
  const xCloseBtn = qs('#crop-advisory-x-close', modalEl);

  const closeHandler = () => {
    modalEl.style.display = 'none';
    document.body.style.overflow = '';
  };

  if (closeBtn) on(closeBtn, 'click', closeHandler);
  if (xCloseBtn) on(xCloseBtn, 'click', closeHandler);

  on(modalEl, 'click', (e) => {
    if (e.target === modalEl) closeHandler();
  });

  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && modalEl.style.display === 'flex') {
      closeHandler();
    }
  });
}

export async function open(crop = 'Wheat', location = 'Kanpur') {
  let modal = document.getElementById('crop-advisory-backdrop');
  if (!modal) {
    const range = document.createRange();
    const frag = range.createContextualFragment(render());
    document.body.appendChild(frag);
    modal = document.getElementById('crop-advisory-backdrop');
    init(modal);
  }

  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';

  const locInput = document.getElementById('advisory-modal-location');
  const cropInput = document.getElementById('advisory-modal-crop');
  const contentDiv = document.getElementById('crop-advisory-content');

  if (locInput) locInput.value = location.toLowerCase();
  if (cropInput) cropInput.value = crop.toLowerCase();

  if (contentDiv) {
    contentDiv.innerHTML = `
      <div style="text-align: center; padding: 60px 20px;">
        <div style="font-size: 32px; margin-bottom: 12px; animation: pulse 1s infinite;">🌱</div>
        <p style="color: #94a3b8; font-size: 14px;">Fetching multi-agent advisory report for <strong>${crop}</strong> in <strong>${location}</strong>...</p>
      </div>
    `;

    try {
      const res = await fetchAgentAdvisory({ crop, location });
      const reportMd = res.final_report || res.reply || 'No report generated.';
      contentDiv.innerHTML = parseAdvisoryMarkdown(reportMd);
    } catch (err) {

      contentDiv.innerHTML = `<div style="color: #ef4444; padding: 20px;">Error loading advisory report: ${err.message}</div>`;
    }
  }
}
