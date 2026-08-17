/**
 * AgriSense — CropRecommendation Component
 *
 * Sensor-based AI crop recommendation card.
 * Left column: Sensor ID input + Sensor Connected status.
 * Right column: Recommended crop result with confidence score.
 *
 * API:
 *   render(data)    → HTML string
 *   init(container) → Attaches "Fetch Data" button handler
 *
 * Data contract:
 *   data.sensor         { id, connected, lastSync }
 *   data.recommendation { crop, suitability, confidence, icon }
 *
 * Service boundary:
 *   The "Fetch Data" button calls data.onFetch(sensorId) if provided.
 *   app.js wires this callback to sensorService + cropService.
 *   Components must NOT import or call services directly.
 */

import { on, qs } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

/* ── Public: render ───────────────────────────────────────── */

/**
 * @param {{
 *   sensor?: {
 *     id: string,
 *     connected: boolean,
 *     lastSync: string,
 *   },
 *   recommendation?: {
 *     crop: string,
 *     suitability: string,
 *     confidence: number,
 *     icon: string,
 *   },
 *   onFetch?: (sensorId: string) => void,
 * }} [data]
 * @returns {string}
 */
export function render(data = {}) {
  const {
    sensor = {
      id: 'SN-AX12B7',
      connected: true,
      lastSync: '14 Aug 2025, 10:30 AM',
    },
    recommendation = {
      crop: 'Wheat',
      suitability: t('highlySuitable'),
      confidence: 92,
      icon: 'wheat',
    },
  } = data;

  const confidencePct = Math.min(100, Math.max(0, recommendation.confidence));

  return `
    <div class="card crop-rec-card" id="crop-recommendation-mount">

      <!-- ── Header (full-width) ────────────────────────── -->
      <div class="crop-rec-header">
        <h2 class="crop-rec-title">
          <span class="crop-rec-title-icon" aria-hidden="true">
            <i data-lucide="sprout"></i>
          </span>
          ${t('cropRecTitle')}
        </h2>
        <p class="crop-rec-desc">
          ${t('cropRecDesc')}
        </p>
      </div>

      <!-- ── Two-column body ────────────────────────────── -->
      <div class="crop-rec-body">

        <!-- LEFT: Sensor input + status -->
        <div class="crop-rec-left">

          <!-- Sensor ID form -->
          <div class="crop-rec-input-section">
            <label class="crop-rec-field-label" for="crop-sensor-input">
              ${t('enterSensorId')}
            </label>
            <div class="crop-rec-input-row">
              <input
                type="text"
                id="crop-sensor-input"
                class="crop-rec-input"
                value="${sensor.id}"
                placeholder="e.g. SN-AX12B7"
                aria-label="Sensor ID"
                autocomplete="off"
                spellcheck="false"
              >
              <button
                class="crop-rec-fetch-btn"
                id="crop-fetch-btn"
                aria-label="Fetch data for sensor ${sensor.id}"
              >
                ${t('fetchData')}
              </button>
            </div>
          </div>

          <!-- Sensor Connected status -->
          <div
            class="crop-rec-sensor-card"
            role="status"
            aria-label="Sensor ${sensor.id} ${sensor.connected ? 'connected' : 'disconnected'}"
          >
            <div class="crop-rec-sensor-info">
              <div class="crop-rec-sensor-status">
                <span class="crop-rec-status-dot" aria-hidden="true"></span>
                <span class="crop-rec-status-text">${t('sensorConnected')}</span>
              </div>
              <p class="crop-rec-sensor-id">${sensor.id}</p>
              <p class="crop-rec-sensor-sync">Last Sync: ${sensor.lastSync}</p>
            </div>
            <div class="crop-rec-sensor-illus" aria-hidden="true">
              <i data-lucide="radio"></i>
            </div>
          </div>

        </div>

        <!-- Vertical divider -->
        <div class="crop-rec-col-divider" aria-hidden="true"></div>

        <!-- RIGHT: Recommended crop result -->
        <div class="crop-rec-right">

          <p class="crop-rec-result-label">${t('recommendedCrop')}</p>

          <!-- Crop icon + name + suitability -->
          <div class="crop-rec-crop-row">
            <div class="crop-rec-crop-icon" aria-hidden="true">
              <i data-lucide="${recommendation.icon}"></i>
            </div>
            <div class="crop-rec-crop-info">
              <h3 class="crop-rec-crop-name">${recommendation.crop}</h3>
              <span class="badge badge--success crop-rec-badge" aria-label="Suitability: ${recommendation.suitability}">
                ${recommendation.suitability}
              </span>
            </div>
          </div>

          <!-- Confidence Score + progress bar -->
          <div class="crop-rec-confidence" aria-label="Confidence score: ${confidencePct}%">
            <div class="crop-rec-confidence-header">
              <span class="crop-rec-confidence-label">${t('confidenceScore')}</span>
              <span class="crop-rec-confidence-value">${confidencePct}%</span>
            </div>
            <div
              class="crop-rec-progress-track"
              role="progressbar"
              aria-valuenow="${confidencePct}"
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                class="crop-rec-progress-fill"
                style="width: ${confidencePct}%"
              ></div>
            </div>
          </div>

          <!-- CTA link -->
          <button type="button" class="card-link crop-rec-full-link" id="crop-rec-full-link">
            ${t('viewFullRec')}
            <i data-lucide="arrow-right" aria-hidden="true"></i>
          </button>

        </div>
      </div>
    </div>`;
}

/* ── Public: init ─────────────────────────────────────────── */

/**
 * @param {HTMLElement} container
 */
export function init(container) {
  const fetchBtn = qs('#crop-fetch-btn', container);
  const input    = qs('#crop-sensor-input', container);

  if (!fetchBtn || !input) return;

  on(fetchBtn, 'click', () => {
    const sensorId = input.value.trim();
    if (!sensorId) {
      input.focus();
      return;
    }

    // Delegate to app.js via the onFetch callback stored on the element.
    // Direct service calls are not allowed inside components.
    const onFetch = container._onFetch;
    if (typeof onFetch === 'function') {
      onFetch(sensorId);
    } else {
      // Phase 2A: visual loading state only
      fetchBtn.textContent = 'Loading...';
      fetchBtn.disabled = true;
      setTimeout(() => {
        fetchBtn.textContent = 'Fetch Data';
        fetchBtn.disabled = false;
      }, 800);
    }
  });
}
