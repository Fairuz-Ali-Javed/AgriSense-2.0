/**
 * AgriSense — SoilContent Component
 *
 * Displays live soil metric readings across an 8-card grid (2x4).
 * Each metric card features a pastel background with an accent color.
 *
 * API:
 *   render(data)    → HTML string
 *   init(container) → Lifecycle hook (no interactive events)
 *
 * Data contract:
 *   data.metrics { [key]: { value, unit, label, status } }
 */

import { t } from '../utils/i18n.js';

const METRIC_CONFIG = [
  { key: 'ph',            nameKey: 'metricPh',         attr: 'ph',         icon: 'test-tubes' },
  { key: 'moisture',      nameKey: 'metricMoisture',   attr: 'moisture',   icon: 'droplets' },
  { key: 'nitrogen',      nameKey: 'metricNitrogen',   attr: 'nitrogen',   icon: 'leaf' },
  { key: 'phosphorus',    nameKey: 'metricPhosphorus', attr: 'phosphorus', icon: 'flask-conical' },
  { key: 'potassium',     nameKey: 'metricPotassium',  attr: 'potassium',  icon: 'beaker' },
  { key: 'organicMatter', nameKey: 'metricOrganic',    attr: 'organic',    icon: 'sprout' },
  { key: 'ec',            nameKey: 'metricEc',         attr: 'ec',         icon: 'zap' },
  { key: 'soilTemp',      nameKey: 'metricSoilTemp',   attr: 'temp',       icon: 'thermometer' },
];

const DEFAULT_METRICS = {
  ph:            { value: 6.8,  unit: '',      label: 'Slightly Acidic', status: 'normal' },
  moisture:      { value: 23,   unit: '%',     label: 'Optimal',         status: 'good'   },
  nitrogen:      { value: 56,   unit: 'kg/ha', label: 'Medium',          status: 'normal' },
  phosphorus:    { value: 32,   unit: 'kg/ha', label: 'Medium',          status: 'normal' },
  potassium:     { value: 245,  unit: 'kg/ha', label: 'High',            status: 'high'   },
  organicMatter: { value: 2.1,  unit: '%',     label: 'Good',            status: 'good'   },
  ec:            { value: 0.78, unit: 'dS/m',  label: 'Normal',          status: 'normal' },
  soilTemp:      { value: 28,   unit: '°C',    label: 'Normal',          status: 'normal' },
};

/* ── Private: render helpers ─────────────────────────────── */

/**
 * @param {{ key: string, nameKey: string, attr: string, icon: string }} config
 * @param {{ value: number|string, unit?: string, label?: string, status?: string }} [metric]
 * @returns {string}
 */
function renderMetricCard(config, metric = {}) {
  const value = metric.value ?? '--';
  const unitHtml = metric.unit ? ` <span class="soil-metric-unit">${metric.unit}</span>` : '';
  const status = metric.label || metric.status || '';

  return `
    <div class="soil-metric-card" data-metric="${config.attr}">
      <span class="soil-metric-name">${t(config.nameKey)}</span>
      <span class="soil-metric-value">${value}${unitHtml}</span>
      <span class="soil-metric-status">${status}</span>
    </div>`;
}

/* ── Public: render ───────────────────────────────────────── */

/**
 * @param {{
 *   metrics?: Object.<string, { value: number|string, unit?: string, label?: string, status?: string }>
 * }} [data]
 * @returns {string}
 */
export function render(data = {}) {
  const metrics = data.metrics || DEFAULT_METRICS;
  const cardsHtml = METRIC_CONFIG.map(config => renderMetricCard(config, metrics[config.key])).join('');

  return `
    <div class="card soil-content" id="soil-content-mount">
      <div class="soil-content-header">
        <h2 class="soil-content-title">
          <i data-lucide="test-tube-diagonal" aria-hidden="true"></i>
          ${t('soilContentTitle')}
        </h2>
      </div>

      <div class="soil-metric-grid">
        ${cardsHtml}
      </div>

    </div>`;
}

/* ── Public: init ─────────────────────────────────────────── */

/**
 * @param {HTMLElement} _container
 */
export function init(_container) {
  // No interactive events needed
}
