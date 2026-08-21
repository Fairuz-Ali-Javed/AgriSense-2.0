
import { on, qs } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

const SENSOR_PRESETS = [
  { id: 'SN-AX12B7', label: 'SN-AX12B7 • North Field (Wheat Soil)' },
  { id: 'SN-BY34C9', label: 'SN-BY34C9 • South Orchard (Rice / Wet Soil)' },
  { id: 'SN-CZ56D1', label: 'SN-CZ56D1 • Greenhouse #1 (Tomato / Organic Rich)' },
  { id: 'SN-DW78E3', label: 'SN-DW78E3 • East Field (Maize / Dryland)' },
  { id: 'SN-GH78F4', label: 'SN-GH78F4 • Polyhouse #2 (Bell Pepper / High NPK)' },
  { id: 'SN-PL90K2', label: 'SN-PL90K2 • West Plateau (Cotton / Alkaline)' },
  { id: 'SN-VR45M8', label: 'SN-VR45M8 • Riverside (Sugarcane / Floodplain Silt)' },
];

export function render(data = {}) {
  const sensor = data.sensor;
  const recommendation = data.recommendation;
  const hasSensor = !!(sensor && sensor.id);

  const confidencePct = (recommendation && recommendation.confidence) ? Math.min(100, Math.max(0, recommendation.confidence)) : 0;

  const presets = data.sensorsList || SENSOR_PRESETS;
  const sensorOptions = presets.map(s => {
    const sensorId = s.id || s.sensorId;
    const name = s.name || '';
    const loc = s.location || '';
    const label = s.label || `${sensorId} • ${name}${loc ? ' (' + loc + ')' : ''}`;
    return `
      <option value="${sensorId}" ${hasSensor && sensorId === sensor.id ? 'selected' : ''}>
        ${label}
      </option>
    `;
  }).join('');

  const selectPlaceholder = !hasSensor ? `<option value="" disabled selected>-- Select Sensor --</option>` : '';

  const leftCardHtml = hasSensor ? `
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
  ` : `
          <!-- No Sensor Selected status -->
          <div
            class="crop-rec-sensor-card"
            style="background-color: var(--color-bg-input); border-color: var(--color-border);"
            role="status"
            aria-label="No sensor selected"
          >
            <div class="crop-rec-sensor-info">
              <div class="crop-rec-sensor-status">
                <span class="crop-rec-status-dot" style="background-color: var(--color-text-muted);" aria-hidden="true"></span>
                <span class="crop-rec-status-text" style="color: var(--color-text-secondary);">${t('noSensorSelected') || 'No Sensor Selected'}</span>
              </div>
              <p class="crop-rec-sensor-id">--</p>
              <p class="crop-rec-sensor-sync">Select a probe from the list</p>
            </div>
            <div class="crop-rec-sensor-illus" style="color: var(--color-text-muted); opacity: 0.5;" aria-hidden="true">
              <i data-lucide="radio-off"></i>
            </div>
          </div>
  `;

  const rightColumnHtml = hasSensor && recommendation ? `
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
  ` : `
          <div class="crop-rec-placeholder-state" style="display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; height: 100%; min-height: 160px; gap: var(--space-2);">
            <div class="crop-rec-crop-icon" style="background-color: var(--color-bg-input); border-radius: var(--radius-xl); display: flex; align-items: center; justify-content: center; width: 48px; height: 48px;">
              <i data-lucide="help-circle" style="width: 24px; height: 24px; color: var(--color-text-secondary);"></i>
            </div>
            <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); font-weight: var(--font-weight-medium); margin-top: var(--space-2);">
              ${t('selectSensorPrediction') || 'Select sensor to get prediction'}
            </p>
          </div>
  `;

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
              <select
                id="crop-sensor-input"
                class="crop-rec-input crop-rec-select"
                aria-label="Select Sensor ID"
              >
                ${selectPlaceholder}
                ${sensorOptions}
              </select>
              <button
                class="crop-rec-fetch-btn"
                id="crop-fetch-btn"
                aria-label="Fetch data for selected sensor"
              >
                ${t('fetchData')}
              </button>
            </div>
          </div>

          ${leftCardHtml}

        </div>

        <!-- Vertical divider -->
        <div class="crop-rec-col-divider" aria-hidden="true"></div>

        <!-- RIGHT: Recommended crop result -->
        <div class="crop-rec-right">
          ${rightColumnHtml}
        </div>
      </div>
    </div>`;
}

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

    const onFetch = container._onFetch;
    if (typeof onFetch === 'function') {
      onFetch(sensorId);
    } else {

      fetchBtn.textContent = 'Loading...';
      fetchBtn.disabled = true;
      setTimeout(() => {
        fetchBtn.textContent = 'Fetch Data';
        fetchBtn.disabled = false;
      }, 800);
    }
  });
}
