
import { t } from '../utils/i18n.js';

const METRIC_CONFIG = [
  { key: 'N',           nameKey: 'metricNitrogen',    attr: 'nitrogen',    icon: 'leaf' },
  { key: 'P',           nameKey: 'metricPhosphorus',  attr: 'phosphorus',  icon: 'flask-conical' },
  { key: 'K',           nameKey: 'metricPotassium',   attr: 'potassium',   icon: 'beaker' },
  { key: 'ph',          nameKey: 'metricPh',          attr: 'ph',          icon: 'test-tubes' },
  { key: 'temperature', nameKey: 'metricTemperature', attr: 'temperature', icon: 'thermometer' },
  { key: 'humidity',    nameKey: 'metricHumidity',    attr: 'humidity',    icon: 'droplets' },
  { key: 'rainfall',    nameKey: 'metricRainfall',    attr: 'rainfall',    icon: 'cloud-rain' },
];

const DEFAULT_METRICS = {
  N:           { value: 90,   unit: 'kg/ha', label: 'High',            status: 'good'   },
  P:           { value: 42,   unit: 'kg/ha', label: 'Medium',          status: 'normal' },
  K:           { value: 200,  unit: 'kg/ha', label: 'High',            status: 'good'   },
  ph:          { value: 6.5,  unit: '',      label: 'Slightly Acidic', status: 'normal' },
  temperature: { value: 25,   unit: '°C',    label: 'Normal',          status: 'normal' },
  humidity:    { value: 80,   unit: '%',     label: 'High',            status: 'good'   },
  rainfall:    { value: 200,  unit: 'mm',    label: 'Moderate',        status: 'normal' },
};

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

export function render(data = {}) {
  const metrics = data.metrics || DEFAULT_METRICS;
  const cardsHtml = METRIC_CONFIG.map(config => renderMetricCard(config, metrics[config.key])).join('');

  return `
    <div class="card soil-content" id="soil-content-mount">
      <div class="soil-content-header" style="display:flex;justify-content:space-between;align-items:center;">
        <h2 class="soil-content-title">
          <i data-lucide="test-tube-diagonal" aria-hidden="true"></i>
          ${t('soilContentTitle')}
        </h2>
        <button type="button" class="btn btn--outline btn--sm" id="soil-sync-btn" title="Fetch live sensor telemetry from backend">
          <i data-lucide="refresh-cw"></i> Sync Live Telemetry
        </button>
      </div>

      <div class="soil-metric-grid">
        ${cardsHtml}
      </div>

    </div>`;
}

export function init(_container) {

}
