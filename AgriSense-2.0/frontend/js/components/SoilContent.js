
import { t } from '../utils/i18n.js';

const METRIC_CONFIG = [
  { key: 'ph', nameKey: 'metricPh', attr: 'ph' },
  { key: 'moisture', nameKey: 'metricMoisture', attr: 'moisture' },
  { key: 'nitrogen', nameKey: 'metricNitrogen', attr: 'nitrogen' },
  { key: 'phosphorus', nameKey: 'metricPhosphorus', attr: 'phosphorus' },
  { key: 'potassium', nameKey: 'metricPotassium', attr: 'potassium' },
  { key: 'organicMatter', nameKey: 'metricOrganic', attr: 'organic' },
  { key: 'ec', nameKey: 'metricEc', attr: 'ec' },
  { key: 'soilTemp', nameKey: 'metricSoilTemp', attr: 'temp' },
];

function formatValue(value) {
  if (value === null || value === undefined || value === '') {
    return '--';
  }

  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return String(value);
  }

  return String(Number(numberValue.toFixed(2)));
}

function renderMetricCard(config, metric) {
  if (!metric) {
    return `
      <div class="soil-metric-card" data-metric="${config.attr}">
        <span class="soil-metric-name">${t(config.nameKey)}</span>
        <span class="soil-metric-value">--</span>
        <span class="soil-metric-status">No Data</span>
      </div>
    `;
  }

  const value = formatValue(metric.value);

  const unitHtml = metric.unit
    ? ` <span class="soil-metric-unit">${metric.unit}</span>`
    : '';

  const status = metric.label || metric.status || 'Live Data';

  return `
    <div class="soil-metric-card" data-metric="${config.attr}">
      <span class="soil-metric-name">${t(config.nameKey)}</span>

      <span class="soil-metric-value">
        ${value}${unitHtml}
      </span>

      <span class="soil-metric-status">${status}</span>
    </div>
  `;
}

export function render(data = {}) {
  const metrics = data.metrics || {};

  const cardsHtml = METRIC_CONFIG
    .map((config) => renderMetricCard(config, metrics[config.key]))
    .join('');

  return `
    <div class="card soil-content" id="soil-content-mount">

      <div
        class="soil-content-header"
        style="display:flex;justify-content:space-between;align-items:center;"
      >
        <h2 class="soil-content-title">
          <i
            data-lucide="test-tube-diagonal"
            aria-hidden="true"
          ></i>
          ${t('soilContentTitle')}
        </h2>

        <button
          type="button"
          class="btn btn--outline btn--sm"
          id="soil-sync-btn"
          title="Fetch live sensor telemetry from backend"
        >
          <i data-lucide="refresh-cw"></i>
          Sync Live Telemetry
        </button>
      </div>

      <div class="soil-metric-grid">
        ${cardsHtml}
      </div>

    </div>
  `;
}

export function init(_container) {

}