
import { qs, on, setHTML } from '../utils/dom.js';
import { fetchWeather } from '../services/weatherService.js';

let _cachedWeather = null;

const IMD_EXTENDED_7DAYS = [
  {
    day: 'Friday (Today)',
    date: '15 Aug 2025',
    icon: 'cloud-sun',
    condition: 'Partly Cloudy',
    maxTemp: 33,
    minTemp: 25,
    rhMorning: 74,
    rhEvening: 52,
    rainfallMm: '0.0 mm',
    rainProbability: '5%',
    windSpeed: '12 km/h',
    windDir: 'ENE',
    cloudCover: '3 Octas',
    imdWarning: 'Green (No Warning)',
    imdWarningClass: 'success',
    cropAdvisory: 'Optimal weather for top-dressing Nitrogen & foliar micronutrient spraying.',
    irrigationAdvisory: 'Continue scheduled light irrigation in vegetable and pulse crops.'
  },
  {
    day: 'Saturday',
    date: '16 Aug 2025',
    icon: 'sun',
    condition: 'Sunny & Clear',
    maxTemp: 34,
    minTemp: 26,
    rhMorning: 68,
    rhEvening: 46,
    rainfallMm: '0.0 mm',
    rainProbability: '0%',
    windSpeed: '10 km/h',
    windDir: 'E',
    cloudCover: '1 Octa',
    imdWarning: 'Green (No Warning)',
    imdWarningClass: 'success',
    cropAdvisory: 'Favorable for insecticide/fungicide application. High solar radiation favors photosynthesis.',
    irrigationAdvisory: 'Irrigate nursery beds and light textured soils during evening hours.'
  },
  {
    day: 'Sunday',
    date: '17 Aug 2025',
    icon: 'cloud-sun',
    condition: 'Increasing Cloudiness',
    maxTemp: 32,
    minTemp: 24,
    rhMorning: 76,
    rhEvening: 58,
    rainfallMm: '2.5 mm',
    rainProbability: '25%',
    windSpeed: '14 km/h',
    windDir: 'ESE',
    cloudCover: '5 Octas',
    imdWarning: 'Yellow (Watch / Be Updated)',
    imdWarningClass: 'warning',
    cropAdvisory: 'Complete harvesting of mature pulses/fodder crops before evening. Cover threshing floor.',
    irrigationAdvisory: 'Withhold fresh irrigation cycles in view of forecasted Monday showers.'
  },
  {
    day: 'Monday',
    date: '18 Aug 2025',
    icon: 'cloud-rain',
    condition: 'Moderate Rain & Thunder',
    maxTemp: 31,
    minTemp: 24,
    rhMorning: 88,
    rhEvening: 72,
    rainfallMm: '24.0 mm',
    rainProbability: '75%',
    windSpeed: '18 km/h',
    windDir: 'SE',
    cloudCover: '7 Octas',
    imdWarning: 'Orange (Alert / Be Prepared)',
    imdWarningClass: 'danger',
    cropAdvisory: 'Strictly avoid chemical sprays & urea broadcasting (risk of heavy wash-off). Clear field bunds.',
    irrigationAdvisory: 'Suspend all irrigation. Ensure drainage channels in low-lying crop fields are clear.'
  },
  {
    day: 'Tuesday',
    date: '19 Aug 2025',
    icon: 'cloud-rain',
    condition: 'Light to Moderate Showers',
    maxTemp: 29,
    minTemp: 23,
    rhMorning: 92,
    rhEvening: 78,
    rainfallMm: '14.5 mm',
    rainProbability: '65%',
    windSpeed: '16 km/h',
    windDir: 'SE',
    cloudCover: '6 Octas',
    imdWarning: 'Yellow (Watch / Be Updated)',
    imdWarningClass: 'warning',
    cropAdvisory: 'Inspect crop roots for waterlogging. Check underside of leaves for early blight/damping off.',
    irrigationAdvisory: 'No irrigation needed. Utilize conserved soil moisture for root aeration.'
  },
  {
    day: 'Wednesday',
    date: '20 Aug 2025',
    icon: 'cloud',
    condition: 'Overcast with Breaks',
    maxTemp: 30,
    minTemp: 23,
    rhMorning: 80,
    rhEvening: 60,
    rainfallMm: '1.0 mm',
    rainProbability: '20%',
    windSpeed: '12 km/h',
    windDir: 'E',
    cloudCover: '4 Octas',
    imdWarning: 'Green (No Warning)',
    imdWarningClass: 'success',
    cropAdvisory: 'Resume bio-fertilizer and organic manure application. Good soil moisture for weed management.',
    irrigationAdvisory: 'Soil profile remains saturated. Irrigation not required.'
  },
  {
    day: 'Thursday',
    date: '21 Aug 2025',
    icon: 'sun',
    condition: 'Mostly Sunny',
    maxTemp: 33,
    minTemp: 25,
    rhMorning: 70,
    rhEvening: 50,
    rainfallMm: '0.0 mm',
    rainProbability: '5%',
    windSpeed: '11 km/h',
    windDir: 'ENE',
    cloudCover: '2 Octas',
    imdWarning: 'Green (No Warning)',
    imdWarningClass: 'success',
    cropAdvisory: 'Safe window for sowing rabi nursery beds, hoeing, and intercultural operations.',
    irrigationAdvisory: 'Inspect moisture depth; resume normal micro-irrigation schedule as needed.'
  }
];

export function render(weather = {}, selectedLocation = 'Kanpur, Uttar Pradesh') {
  _cachedWeather = weather;
  const current = weather.current || {
    temp: 32,
    condition: 'Partly Cloudy',
    humidity: 62,
    wind: 12,
    rainfall: 0,
    uvIndex: 7,
    dewPoint: 22,
    pressure: '1012 hPa',
    soilMoistureEvapRate: '3.8 mm/day',
    spraySuitability: 'Optimal (Low drift risk)',
    irrigationAdvice: 'Normal irrigation cycle',
  };

  const list = (weather.forecast && weather.forecast.length) ? weather.forecast : IMD_EXTENDED_7DAYS;

  const rows = list.map((f, i) => {
    const dayLabel = f.day || 'Today';
    const dateLabel = f.date || '';
    const iconName = f.icon || 'cloud-sun';
    const condition = f.condition || 'Partly Cloudy';
    const maxT = f.high ?? f.maxTemp ?? 32;
    const minT = f.low ?? f.minTemp ?? 24;
    const rhVal = f.humidity ?? f.rhMorning ?? 65;
    const rainPct = f.rainChance || f.rainProbability || '0%';
    const windSpeed = f.wind || `${f.windSpeed || 12} km/h`;
    const cropAdv = f.sprayAdvisory || f.cropAdvisory || 'Optimal weather for field operations.';
    const irriAdv = f.irrigationAdvisory || 'Normal irrigation cycle.';

    const rainInt = parseInt(rainPct);
    const warningClass = rainInt >= 60 ? 'danger' : rainInt >= 30 ? 'warning' : 'success';
    const warningLabel = rainInt >= 60 ? 'Orange (Alert)' : rainInt >= 30 ? 'Yellow (Watch)' : 'Green (No Warning)';

    return `
    <tr class="imd-table-row ${i === 0 ? 'imd-table-row--today' : ''}">
      <td class="imd-col-date">
        <strong>${dayLabel}</strong>
        <span class="imd-sub-date">${dateLabel}</span>
      </td>
      <td class="imd-col-condition">
        <span class="imd-weather-icon">
          <i data-lucide="${iconName}"></i>
        </span>
        <span>${condition}</span>
      </td>
      <td class="imd-col-temp">
        <span class="imd-temp-max">${maxT}°</span> / <span class="imd-temp-min">${minT}°C</span>
      </td>
      <td class="imd-col-rh">
        <span>${rhVal}%</span>
      </td>
      <td class="imd-col-rain">
        <span class="badge badge--${warningClass}">
          ${rainPct}
        </span>
      </td>
      <td class="imd-col-wind">
        ${windSpeed}
      </td>
      <td class="imd-col-warning">
        <span class="imd-warning-pill imd-warning-pill--${warningClass}">
          ${warningLabel}
        </span>
      </td>
      <td class="imd-col-advisory">
        <p class="imd-adv-crop"><i data-lucide="sprout"></i> ${cropAdv}</p>
        <p class="imd-adv-irri"><i data-lucide="droplet"></i> ${irriAdv}</p>
      </td>
    </tr>`;
  }).join('');

  return `
    <div class="weather-modal-backdrop" id="weather-modal-backdrop" role="dialog" aria-modal="true" aria-hidden="true">
      <div class="weather-modal-panel">

        <!-- IMD Header Banner -->
        <div class="imd-header">
          <div class="imd-header-branding">
            <div class="imd-emblem-badge">
              <i data-lucide="cloud-lightning"></i>
              IMD Agromet Advisory Service (AAS) • Ministry of Earth Sciences
            </div>
            <h2 class="imd-title">7-Day Medium Range Weather Forecast &amp; Farmer Advisory</h2>
            <p class="imd-subtitle">
              <i data-lucide="satellite"></i> Live Satellite Telemetry • ${selectedLocation}
            </p>
          </div>

          <div class="imd-header-controls">
            <div class="imd-district-box">
              <label for="imd-district-select" class="sr-only">Select District</label>
              <select class="weather-district-select imd-select" id="imd-district-select">
                <option value="Kanpur, Uttar Pradesh" ${selectedLocation.includes('Kanpur') ? 'selected' : ''}>📍 Kanpur (Central Plain Zone)</option>
                <option value="Lucknow, Uttar Pradesh" ${selectedLocation.includes('Lucknow') ? 'selected' : ''}>📍 Lucknow (Awadh Zone)</option>
                <option value="Agra, Uttar Pradesh" ${selectedLocation.includes('Agra') ? 'selected' : ''}>📍 Agra (South-Western Semi-Arid)</option>
                <option value="Varanasi, Uttar Pradesh" ${selectedLocation.includes('Varanasi') ? 'selected' : ''}>📍 Varanasi (Eastern Plain Zone)</option>
                <option value="Meerut, Uttar Pradesh" ${selectedLocation.includes('Meerut') ? 'selected' : ''}>📍 Meerut (Western Plain Zone)</option>
                <option value="Indore, Madhya Pradesh" ${selectedLocation.includes('Indore') ? 'selected' : ''}>📍 Indore (Malwa Plateau)</option>
                <option value="Ludhiana, Punjab" ${selectedLocation.includes('Ludhiana') ? 'selected' : ''}>📍 Ludhiana (Central Punjab Zone)</option>
              </select>
            </div>

            <button type="button" class="weather-modal-close" id="weather-modal-close-btn" aria-label="Close">
              <i data-lucide="x"></i>
            </button>
          </div>
        </div>

        <!-- Real-Time Atmospheric Synopsis Cards -->
        <div class="imd-synopsis-grid">
          <div class="imd-synopsis-card">
            <span class="imd-syn-label">Current Surface Temperature</span>
            <div class="imd-syn-val text-brand">${current.temp}°C</div>
            <span class="imd-syn-desc">${current.condition}</span>
          </div>

          <div class="imd-synopsis-card">
            <span class="imd-syn-label">Relative Humidity (RH)</span>
            <div class="imd-syn-val">${current.humidity}%</div>
            <span class="imd-syn-desc">Dew Point: ${current.dewPoint ?? 22}°C</span>
          </div>

          <div class="imd-synopsis-card">
            <span class="imd-syn-label">Surface Wind &amp; Direction</span>
            <div class="imd-syn-val">${current.wind} km/h</div>
            <span class="imd-syn-desc">Heading: ${current.windDirection || 'ENE'}</span>
          </div>

          <div class="imd-synopsis-card">
            <span class="imd-syn-label">Barometric Pressure &amp; Evap</span>
            <div class="imd-syn-val">${current.pressure || '1012 hPa'}</div>
            <span class="imd-syn-desc">Evaporation: ${current.soilMoistureEvapRate || '3.8 mm/d'}</span>
          </div>
        </div>

        <!-- 7-Day Detailed IMD Agromet Matrix -->
        <div class="imd-table-wrap">
          <table class="imd-forecast-table">
            <thead>
              <tr>
                <th>Day &amp; Date</th>
                <th>Weather Summary</th>
                <th>Max / Min Temp</th>
                <th>Relative Humidity</th>
                <th>Rain Probability</th>
                <th>Wind Speed</th>
                <th>Vigilance</th>
                <th>Agricultural Advisory &amp; Decision</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>

        <!-- IMD Legend Footer -->
        <div class="imd-legend-footer">
          <span class="imd-legend-title">IMD Warning Level Index:</span>
          <span class="imd-legend-pill imd-warning-pill--success">🟢 Green (No Warning — Normal Operations)</span>
          <span class="imd-legend-pill imd-warning-pill--warning">🟡 Yellow (Be Updated — Monitor Soil Moisture)</span>
          <span class="imd-legend-pill imd-warning-pill--danger">🟠 Orange (Be Prepared — Postpone Chemical Spray &amp; Irrigation)</span>
        </div>

      </div>
    </div>`;
}

export function init(backdropEl) {
  if (!backdropEl) return;
  const closeBtn = qs('#weather-modal-close-btn', backdropEl);
  const districtSelect = qs('#imd-district-select', backdropEl);

  function close() {
    backdropEl.classList.remove('weather-modal-backdrop--open');
    backdropEl.setAttribute('aria-hidden', 'true');
  }

  if (closeBtn) on(closeBtn, 'click', close);
  on(backdropEl, 'click', (e) => {
    if (e.target === backdropEl) close();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdropEl.classList.contains('weather-modal-backdrop--open')) {
      close();
    }
  });

  if (districtSelect) {
    on(districtSelect, 'change', async (e) => {
      const selected = e.target.value;
      const newWeatherData = await fetchWeather(selected);
      open(selected, newWeatherData);

      const cardMount = document.getElementById('weather-card-mount');
      if (cardMount) {
        import('./WeatherCard.js').then((WeatherCard) => {
          setHTML(cardMount, WeatherCard.render(newWeatherData, selected));
          const mount = cardMount.querySelector('#weather-card-mount');
          if (mount) cardMount.innerHTML = mount.innerHTML;
          WeatherCard.init(cardMount);
          if (typeof lucide !== 'undefined') lucide.createIcons();
        });
      }
    });
  }
}

export async function open(location = 'Kanpur, Uttar Pradesh', preloadedWeather = null) {
  let mountContainer = document.getElementById('weather-modal-mount');
  if (!mountContainer) {
    mountContainer = document.createElement('div');
    mountContainer.id = 'weather-modal-mount';
    document.body.appendChild(mountContainer);
  }

  _cachedWeather = preloadedWeather || await fetchWeather(location);

  setHTML(mountContainer, render(_cachedWeather, location));
  const backdropEl = mountContainer.querySelector('.weather-modal-backdrop');
  if (backdropEl) {
    backdropEl.classList.add('weather-modal-backdrop--open');
    backdropEl.setAttribute('aria-hidden', 'false');
    init(backdropEl);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}

