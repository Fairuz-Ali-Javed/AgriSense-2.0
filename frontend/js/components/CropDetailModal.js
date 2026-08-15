/**
 * AgriSense — CropDetailModal Component
 *
 * Full-screen overlay showing ranked crop recommendations
 * with probability bars, suitability badges, and reasons.
 *
 * API:
 *   render(data)    → HTML string (injected into body once)
 *   init(container) → Attaches close handlers
 *   open()          → Show the modal
 *   close()         → Hide the modal
 *
 * Data: receives cropRecommendations array from app.js.
 */

import { on, qs } from '../utils/dom.js';

/* ── Private state ───────────────────────────────────────── */
let _backdrop = null;

/* ── Render helpers ──────────────────────────────────────── */

function renderRow(item) {
  return `
    <div class="crop-detail-row">
      <div class="crop-detail-rank">${item.rank}</div>
      <div class="crop-detail-crop">
        <div class="crop-detail-crop-icon">
          <i data-lucide="${item.icon}"></i>
        </div>
        <span class="crop-detail-crop-name">${item.crop}</span>
      </div>
      <div class="crop-detail-prob">
        <span class="crop-detail-prob-value">${item.probability}%</span>
        <div class="crop-detail-prob-bar">
          <div class="crop-detail-prob-fill" style="width: ${item.probability}%"></div>
        </div>
      </div>
      <div>
        <span class="crop-detail-suit crop-detail-suit--${item.suitClass}">${item.suitability}</span>
      </div>
      <div class="crop-detail-reasons">
        ${item.reasons.map(r => `<span class="crop-detail-reason">${r}</span>`).join('')}
      </div>
      <div class="crop-detail-chevron">
        <i data-lucide="chevron-right"></i>
      </div>
    </div>`;
}

/* ── Public: render ──────────────────────────────────────── */

/**
 * @param {import('../data/cropRecommendations.js').CropRecommendationItem[]} data
 * @returns {string}
 */
export function render(data) {
  return `
    <div class="crop-detail-backdrop" id="crop-detail-backdrop" role="dialog" aria-modal="true" aria-label="Full Crop Recommendation">
      <div class="crop-detail-panel">
        <button class="crop-detail-close" id="crop-detail-close" aria-label="Close">
          <i data-lucide="x"></i>
        </button>

        <div class="crop-detail-header">
          <h2 class="crop-detail-title">
            <i data-lucide="sprout"></i>
            Crop Recommendation (Sensor Based)
          </h2>
          <p class="crop-detail-subtitle">Based on current soil nutrient values</p>
        </div>

        <div class="crop-detail-section-header">
          <div>
            <h3 class="crop-detail-section-title">Recommended Crops (Ranked by Probability)</h3>
            <p class="crop-detail-section-desc">Probabilities indicate suitability of crops based on current soil conditions.</p>
          </div>
          <a href="#" class="crop-detail-info-link">
            <i data-lucide="help-circle"></i>
            How it works?
          </a>
        </div>

        <div class="crop-detail-table-header">
          <span>Rank</span>
          <span>Crop</span>
          <span>Probability</span>
          <span>Suitability</span>
          <span>Why Suitable</span>
          <span></span>
        </div>

        <div class="crop-detail-rows">
          ${data.map(renderRow).join('')}
        </div>
      </div>
    </div>`;
}

/* ── Public: init ────────────────────────────────────────── */

/**
 * @param {HTMLElement} container
 */
export function init(container) {
  _backdrop = container;

  // Close button
  const closeBtn = qs('#crop-detail-close', container);
  if (closeBtn) {
    on(closeBtn, 'click', close);
  }

  // Click backdrop to close
  on(container, 'click', (e) => {
    if (e.target === container) close();
  });

  // Escape key
  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && container.classList.contains('crop-detail-backdrop--open')) {
      close();
    }
  });
}

/* ── Public: open / close ────────────────────────────────── */

export function open() {
  if (!_backdrop) return;
  _backdrop.classList.add('crop-detail-backdrop--open');
  document.body.style.overflow = 'hidden';
}

export function close() {
  if (!_backdrop) return;
  _backdrop.classList.remove('crop-detail-backdrop--open');
  document.body.style.overflow = '';
}
