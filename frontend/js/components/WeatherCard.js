/**
 * AgriSense — WeatherCard Component (Right Rail)
 *
 * Displays current weather conditions, a location/district dropdown,
 * and a 3-column per row forecast grid for the farmer's location.
 * Clicking "View Full Forecast" opens the full 7-day IMD Agromet advisory modal.
 */

import { on, qs } from '../utils/dom.js';
import { t } from '../utils/i18n.js';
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
  // Extract clean day label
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

export function render(data = {}) {
  const {
    location = 'Kanpur, Uttar Pradesh',
    current  = {
      temp: 32, condition: 'Partly Cloudy', icon: 'cloud-sun',
      humidity: 62, wind: 12, rainfall: 0,
    },
    forecast = [],
  } = data;

  // 3-column mini strip (first 3 days: Today, Tomorrow, Next Day)
  const miniForecast = forecast.slice(0, 3);

  return `
    <div class="card weather-card" id="weather-card-mount">

      <!-- Header with Title & District Dropdown -->
      <div class="weather-card-header">
        <div class="weather-header-text">
          <h2 class="card-title">${t('weatherForecast')}</h2>
          <span class="weather-imd-badge">IMD</span>
        </div>
        <select class="weather-card-district-select" id="weather-card-district-select" aria-label="Select Weather District">
          <option value="Kanpur, Uttar Pradesh" selected>Kanpur (Farm)</option>
          <option value="Lucknow, Uttar Pradesh">Lucknow</option>
          <option value="Agra, Uttar Pradesh">Agra</option>
          <option value="Varanasi, Uttar Pradesh">Varanasi</option>
          <option value="Meerut, Uttar Pradesh">Meerut</option>
          <option value="Indore, Madhya Pradesh">Indore</option>
          <option value="Ludhiana, Punjab">Ludhiana</option>
        </select>
      </div>

      <!-- Location Display -->
      <p class="weather-location" id="weather-card-location-label">
        <i data-lucide="map-pin"></i> ${location}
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
  const fullForecastBtn = qs('#weather-forecast-link', container);
  const districtSelect  = qs('#weather-card-district-select', container);
  const locationLabel   = qs('#weather-card-location-label', container);

  if (districtSelect) {
    on(districtSelect, 'change', (e) => {
      const selected = e.target.value;
      if (locationLabel) {
        locationLabel.innerHTML = `<i data-lucide="map-pin"></i> ${selected}`;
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
