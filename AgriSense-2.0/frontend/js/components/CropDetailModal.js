
import { on, qs } from '../utils/dom.js';

let _backdrop = null;

function renderRow(item) {
  return `
    <div class="crop-detail-row-group">
      <div class="crop-detail-row" data-crop="${item.crop}" role="button" tabindex="0">
        <div class="crop-detail-rank">${item.rank}</div>
        <div class="crop-detail-crop">
          <div class="crop-detail-crop-icon">
            <i data-lucide="${item.icon || 'sprout'}"></i>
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
          ${(item.reasons || []).map(r => `<span class="crop-detail-reason">${r}</span>`).join('')}
        </div>
        <div class="crop-detail-chevron" title="Click to view deep soil plan">
          <i data-lucide="chevron-right" class="crop-chevron-icon"></i>
        </div>
      </div>

      <!-- Expandable Agronomic Drawer -->
      <div class="crop-expand-drawer" style="display: none; padding: var(--space-3) var(--space-4); background: var(--color-bg-input); border-bottom: 1px solid var(--color-border); border-radius: var(--radius-sm); margin-bottom: var(--space-2);">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap;">
          <div>
            <h4 style="font-size: var(--font-size-sm); font-weight: 700; color: var(--color-brand); margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
              <i data-lucide="file-spreadsheet" style="width: 16px; height: 16px;"></i>
              ${item.crop} — Soil Nutrient Plan &amp; Cultivation Guide
            </h4>
            <p style="font-size: 12px; color: var(--color-text-secondary); margin: 0;">
              Suitability Match: ${item.probability}% • Target Soil pH: 6.0 – 7.2 • Growth Window: 110 – 130 Days
            </p>
          </div>
          <div style="display: flex; gap: var(--space-2);">
            <a href="#crop-compare" class="btn btn--outline btn--sm" style="font-size: 12px; padding: 4px 12px;">
              <i data-lucide="columns-3" style="width: 14px; height: 14px;"></i> Compare Crop
            </a>
            <a href="#my-sensors" class="btn btn--primary btn--sm" style="font-size: 12px; padding: 4px 12px;">
              <i data-lucide="play" style="width: 14px; height: 14px;"></i> Start Sowing Cycle
            </a>
          </div>
        </div>
      </div>
    </div>`;
}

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
            <p class="crop-detail-section-desc">Click any row or right arrow (›) to expand soil targets, N-P-K adjustments, and sowing schedules.</p>
          </div>
          <button type="button" class="crop-detail-info-link" id="how-it-works-link" style="background: none; border: none; cursor: pointer; text-decoration: underline;">
            <i data-lucide="help-circle"></i>
            How it works?
          </button>
        </div>

        <div class="crop-detail-table-header">
          <span>Rank</span>
          <span>Crop</span>
          <span>Probability</span>
          <span>Suitability</span>
          <span>Why Suitable</span>
          <span>Action</span>
        </div>

        <div class="crop-detail-rows">
          ${data.map(renderRow).join('')}
        </div>
      </div>
    </div>

    <!-- How It Works Explanation Modal Popup -->
    <div class="how-it-works-modal-backdrop" id="how-it-works-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 1100; align-items: center; justify-content: center; padding: 20px;">
      <div class="how-it-works-card" style="background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); max-width: 580px; width: 100%; padding: var(--space-5); position: relative; box-shadow: var(--shadow-lg);">
        <button type="button" id="how-it-works-close" style="position: absolute; top: 16px; right: 16px; background: none; border: none; font-size: 20px; cursor: pointer; color: var(--color-text-secondary);">
          <i data-lucide="x"></i>
        </button>

        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: var(--space-4);">
          <div style="width: 42px; height: 42px; border-radius: 50%; background: rgba(34, 197, 94, 0.12); color: var(--color-brand); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <i data-lucide="cpu" style="width: 24px; height: 24px;"></i>
          </div>
          <div>
            <h3 style="font-size: 18px; font-weight: 700; color: var(--color-text-primary); margin: 0 0 2px 0;">How AgriSense AI Engine Works</h3>
            <p style="font-size: 12px; color: var(--color-text-secondary); margin: 0;">Precision Machine Learning &amp; Soil Agronomy Pipeline</p>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div style="display: flex; gap: 12px;">
            <div style="width: 26px; height: 26px; border-radius: 50%; background: var(--color-brand); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;">1</div>
            <div>
              <h4 style="font-size: 14px; font-weight: 600; color: var(--color-text-primary); margin: 0 0 2px 0;">Live Sensor Telemetry Ingestion 🛰️</h4>
              <p style="font-size: 12px; color: var(--color-text-secondary); margin: 0; line-height: 1.5;">Ingests real-time Nitrogen (N), Phosphorus (P), Potassium (K), Soil pH, Temperature, Humidity, and Rainfall metrics directly from your field probes.</p>
            </div>
          </div>

          <div style="display: flex; gap: 12px;">
            <div style="width: 26px; height: 26px; border-radius: 50%; background: var(--color-brand); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;">2</div>
            <div>
              <h4 style="font-size: 14px; font-weight: 600; color: var(--color-text-primary); margin: 0 0 2px 0;">Artificial Neural Network (ANN-v1) AI Model 🤖</h4>
              <p style="font-size: 12px; color: var(--color-text-secondary); margin: 0; line-height: 1.5;">Evaluates 7 soil parameters against historical multi-crop agronomic datasets to predict confidence probabilities (%) across 22 crops.</p>
            </div>
          </div>

          <div style="display: flex; gap: 12px;">
            <div style="width: 26px; height: 26px; border-radius: 50%; background: var(--color-brand); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;">3</div>
            <div>
              <h4 style="font-size: 14px; font-weight: 600; color: var(--color-text-primary); margin: 0 0 2px 0;">Agronomic Boundary Verification 📊</h4>
              <p style="font-size: 12px; color: var(--color-text-secondary); margin: 0; line-height: 1.5;">Filters crop requirements (e.g. Rice requires high moisture; Wheat requires cool soil 15–25°C) to rank suitability.</p>
            </div>
          </div>

          <div style="display: flex; gap: 12px;">
            <div style="width: 26px; height: 26px; border-radius: 50%; background: var(--color-brand); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0;">4</div>
            <div>
              <h4 style="font-size: 14px; font-weight: 600; color: var(--color-text-primary); margin: 0 0 2px 0;">Actionable Fertilizer &amp; Sowing Guidance 🌾</h4>
              <p style="font-size: 12px; color: var(--color-text-secondary); margin: 0; line-height: 1.5;">Calculates custom N-P-K nutrient top-dressing dosages (e.g., +20 kg Urea), drip irrigation frequency, and seasonal sowing advisories.</p>
            </div>
          </div>
        </div>

        <div style="margin-top: 20px; text-align: right;">
          <button type="button" id="how-it-works-gotit" class="btn btn--primary" style="font-size: 13px; padding: 6px 18px;">Got It!</button>
        </div>
      </div>
    </div>`;
}

function attachRowListeners(container) {
  const rows = container.querySelectorAll('.crop-detail-row');
  rows.forEach((row) => {
    on(row, 'click', () => {
      const parentGroup = row.closest('.crop-detail-row-group');
      const drawer = parentGroup ? parentGroup.querySelector('.crop-expand-drawer') : null;
      const chevron = row.querySelector('.crop-chevron-icon');

      if (drawer) {
        const isHidden = drawer.style.display === 'none';
        drawer.style.display = isHidden ? 'block' : 'none';
        if (chevron) {
          chevron.style.transform = isHidden ? 'rotate(90deg)' : 'rotate(0deg)';
          chevron.style.transition = 'transform 0.2s ease';
        }
      }
    });
  });

  const howLink = qs('#how-it-works-link', container) || document.getElementById('how-it-works-link');
  const howModal = qs('#how-it-works-modal', container) || document.getElementById('how-it-works-modal');
  const howClose = qs('#how-it-works-close', container) || document.getElementById('how-it-works-close');
  const howGotIt = qs('#how-it-works-gotit', container) || document.getElementById('how-it-works-gotit');

  if (howLink && howModal) {
    on(howLink, 'click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      howModal.style.display = 'flex';
      if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    });
  }

  if (howClose && howModal) {
    on(howClose, 'click', () => {
      howModal.style.display = 'none';
    });
  }

  if (howGotIt && howModal) {
    on(howGotIt, 'click', () => {
      howModal.style.display = 'none';
    });
  }

  if (howModal) {
    on(howModal, 'click', (e) => {
      if (e.target === howModal) howModal.style.display = 'none';
    });
  }
}

export function init(container) {
  _backdrop = container;

  const closeBtn = qs('#crop-detail-close', container);
  if (closeBtn) {
    on(closeBtn, 'click', close);
  }

  on(container, 'click', (e) => {
    if (e.target === container) close();
  });

  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && container.classList.contains('crop-detail-backdrop--open')) {
      close();
    }
  });

  attachRowListeners(container);
}

export function update(data, sensorId) {
  if (!_backdrop) {
    _backdrop = document.getElementById('crop-detail-backdrop');
  }
  if (!_backdrop) return;

  const rowsContainer = qs('.crop-detail-rows', _backdrop);
  if (rowsContainer && Array.isArray(data)) {
    rowsContainer.innerHTML = data.map(renderRow).join('');
    attachRowListeners(_backdrop);
  }

  if (sensorId) {
    const subtitleEl = qs('.crop-detail-subtitle', _backdrop);
    if (subtitleEl) {
      subtitleEl.textContent = `Based on live soil nutrient values for probe ${sensorId}`;
    }
  }

  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
}

export function open(data, sensorId) {
  if (!_backdrop) {
    _backdrop = document.getElementById('crop-detail-backdrop');
  }
  if (!_backdrop) return;
  if (data) {
    update(data, sensorId);
  }
  _backdrop.classList.add('crop-detail-backdrop--open');
  document.body.style.overflow = 'hidden';
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
}

export function close() {
  if (!_backdrop) {
    _backdrop = document.getElementById('crop-detail-backdrop');
  }
  if (!_backdrop) return;
  _backdrop.classList.remove('crop-detail-backdrop--open');
  document.body.style.overflow = '';
}
