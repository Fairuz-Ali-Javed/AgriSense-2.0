
import { on, qs, setHTML } from '../utils/dom.js';
import { t } from '../utils/i18n.js';
import { fetchWeather } from '../services/weatherService.js';
import * as WeatherModal from './WeatherModal.js';

const ICON_CLASS_MAP = {
  'sun':        'weather-forecast-icon--sunny',
  'cloud-sun':  'weather-forecast-icon--mixed',
  'cloud':      'weather-forecast-icon--cloudy',
  'cloud-rain': 'weather-forecast-icon--rainy',
};

function iconClass(iconName) {
  return ICON_CLASS_MAP[iconName] ?? 'weather-forecast-icon--mixed';
}

function renderForecastDay(day) {
  let dayName = day.day;
  if (dayName.includes('Today')) dayName = 'Today';
  else if (dayName.includes('Tomorrow')) dayName = 'Tomorrow';
  else {
    const match = dayName.match(/\(([^)]+)\)/);
    dayName = match ? match[1] : dayName.slice(0, 3);
  }

  return `
    <div class="weather-forecast-day">
      <span class="weather-forecast-day-name">${dayName}</span>
      <span class="weather-forecast-icon ${iconClass(day.icon)}" aria-hidden="true">
        <i data-lucide="${day.icon}"></i>
      </span>
      <span class="weather-forecast-temps">
        <span class="weather-forecast-high">${day.high}°</span><span class="weather-forecast-low">/${day.low}°</span>
      </span>
    </div>`;
}

const DISTRICT_LIST = [
  { value: 'Kanpur, Uttar Pradesh', label: 'Kanpur' },
  { value: 'Lucknow, Uttar Pradesh', label: 'Lucknow' },
  { value: 'Agra, Uttar Pradesh', label: 'Agra' },
  { value: 'Varanasi, Uttar Pradesh', label: 'Varanasi' },
  { value: 'Meerut, Uttar Pradesh', label: 'Meerut' },
  { value: 'Indore, Madhya Pradesh', label: 'Indore' },
  { value: 'Ludhiana, Punjab', label: 'Ludhiana' },
];

export function render(data = {}, selectedLocation = '') {
  const {
    location = 'Kanpur, Uttar Pradesh',
    current  = {
      temp: 32, condition: 'Partly Cloudy', icon: 'cloud-sun',
      humidity: 62, wind: 12, rainfall: 0,
    },
    forecast = [],
  } = data;

  const activeLocation = selectedLocation || location;
  const miniForecast = forecast.slice(0, 3);

  const optionsHtml = DISTRICT_LIST.map(d => `
    <option value="${d.value}" ${activeLocation.includes(d.value.split(',')[0]) ? 'selected' : ''}>${d.label}</option>
  `).join('');

  return `
    <div class="card weather-card" id="weather-card-mount">

      <!-- Header with Title & District Dropdown -->
      <div class="weather-card-header">
        <div class="weather-header-text">
          <h2 class="card-title">${t('weatherForecast')}</h2>
          <span class="weather-imd-badge">IMD</span>
        </div>
        <select class="weather-card-district-select" id="weather-card-district-select" aria-label="Select Weather District">
          ${optionsHtml}
        </select>
      </div>

      <!-- Location Display -->
      <p class="weather-location" id="weather-card-location-label">
        <i data-lucide="map-pin"></i> ${activeLocation}
      </p>

      <!-- Current weather -->
      <div class="weather-current" aria-label="Current weather: ${current.temp}°C, ${current.condition}">
        <div class="weather-current-main">
          <span class="weather-current-icon" aria-hidden="true">
            <i data-lucide="${current.icon}"></i>
          </span>
          <span class="weather-current-temp">${current.temp}°C</span>
        </div>
        <span class="weather-current-condition">${current.condition}</span>
      </div>

      <!-- Stats: Humidity / Wind / Rainfall -->
      <div class="weather-stats" role="list" aria-label="Weather stats">
        <div class="weather-stat" role="listitem">
          <span class="weather-stat-label">Humidity</span>
          <span class="weather-stat-value">${current.humidity}%</span>
        </div>
        <div class="weather-stat" role="listitem">
          <span class="weather-stat-label">Wind</span>
          <span class="weather-stat-value">${current.wind} km/h</span>
        </div>
        <div class="weather-stat" role="listitem">
          <span class="weather-stat-label">Rainfall</span>
          <span class="weather-stat-value">${current.rainfall}%</span>
        </div>
      </div>

      <!-- Divider -->
      <div class="weather-forecast-divider" aria-hidden="true"></div>

      <!-- 3-Column Per Row Forecast Grid -->
      <div class="weather-forecast-row weather-forecast-row--3col" aria-label="3-day forecast summary">
        ${miniForecast.map(renderForecastDay).join('')}
      </div>

      <!-- View Full Forecast button -->
      <button type="button" class="weather-forecast-link card-link" id="weather-forecast-link" aria-label="View Full 7-Day IMD Weather Forecast">
        ${t('viewFullForecast')}
        <i data-lucide="arrow-right" aria-hidden="true"></i>
      </button>

    </div>`;
}

export function init(container) {
  if (!container) return;
  const fullForecastBtn = qs('#weather-forecast-link', container);
  const districtSelect  = qs('#weather-card-district-select', container);

  if (districtSelect) {
    on(districtSelect, 'change', async (e) => {
      const selected = e.target.value;
      const updatedWeatherData = await fetchWeather(selected);
      const newCardHtml = render(updatedWeatherData, selected);

      const parent = container.parentElement;
      if (parent) {
        setHTML(container, newCardHtml);

        const mount = container.querySelector('#weather-card-mount');
        if (mount) {
          container.innerHTML = mount.innerHTML;
        }
        init(container);
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    });
  }

  if (fullForecastBtn) {
    on(fullForecastBtn, 'click', (e) => {
      e.preventDefault();
      const currentDistrict = districtSelect ? districtSelect.value : 'Kanpur, Uttar Pradesh';
      WeatherModal.open(currentDistrict);
    });
  }
}
