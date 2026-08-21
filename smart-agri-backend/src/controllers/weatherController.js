
const db = require('../config/database');

const WEATHER_CACHE = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

function getWmoDetails(code) {
  if (code === 0) return { condition: 'Sunny & Clear', icon: 'sun' };
  if (code <= 3) return { condition: 'Partly Cloudy', icon: 'cloud-sun' };
  if (code <= 48) return { condition: 'Overcast & Fog', icon: 'cloud' };
  if (code <= 67) return { condition: 'Light Rain', icon: 'cloud-rain' };
  if (code <= 82) return { condition: 'Moderate to Heavy Rain', icon: 'cloud-rain' };
  if (code >= 95) return { condition: 'Thunderstorm', icon: 'cloud-rain' };
  return { condition: 'Partly Cloudy', icon: 'cloud-sun' };
}

function formatDayName(dateStr, index) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

function formatDateShort(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

exports.getWeather = async (req, res) => {
  const lat = parseFloat(req.query.lat || '26.4499');
  const lon = parseFloat(req.query.lon || '80.3319');
  const locationName = req.query.location || 'Kanpur, Uttar Pradesh';
  const cacheKey = `${lat}_${lon}_${locationName}`;

  const cached = WEATHER_CACHE.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp < CACHE_TTL_MS)) {
    return res.json(cached.data);
  }

  const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,precipitation,weather_code&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;

  try {
    const response = await fetch(openMeteoUrl, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      throw new Error(`Open-Meteo returned status ${response.status}`);
    }

    const data = await response.json();
    const cur = data.current || {};
    const daily = data.daily || {};
    const hourly = data.hourly || {};

    const curDetails = getWmoDetails(cur.weather_code || 0);
    const tempC = Math.round(cur.temperature_2m ?? 30);
    const humidity = cur.relative_humidity_2m ?? 60;
    const windSpeed = Math.round(cur.wind_speed_10m ?? 10);
    const rainfall = cur.precipitation ?? 0;
    const pressure = cur.surface_pressure ? `${Math.round(cur.surface_pressure)} hPa` : '1012 hPa';

    let spraySuitability = 'Optimal (Low drift risk)';
    let irrigationAdvice = 'Normal irrigation cycle';
    if (windSpeed > 18 || rainfall > 2) {
      spraySuitability = 'Poor (High wind/rain drift risk)';
      irrigationAdvice = 'Stop all irrigation (Rain/wet conditions)';
    } else if (tempC > 34) {
      spraySuitability = 'Spray early morning or late evening';
      irrigationAdvice = 'Increase irrigation frequency due to high temperature';
    }

    const hourlyForecast = [];
    if (hourly.time && hourly.time.length) {
      const step = Math.floor(hourly.time.length / 6) || 1;
      for (let i = 0; i < hourly.time.length && hourlyForecast.length < 6; i += step) {
        const timeStr = new Date(hourly.time[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const hDetails = getWmoDetails(hourly.weather_code[i] || 0);
        hourlyForecast.push({
          time: timeStr,
          temp: Math.round(hourly.temperature_2m[i] || tempC),
          icon: hDetails.icon,
          rain: `${hourly.precipitation_probability[i] || 0}%`
        });
      }
    }

    const forecast = [];
    if (daily.time && daily.time.length) {
      for (let i = 0; i < Math.min(7, daily.time.length); i++) {
        const dDetails = getWmoDetails(daily.weather_code[i] || 0);
        const maxT = Math.round(daily.temperature_2m_max[i] || tempC + 2);
        const minT = Math.round(daily.temperature_2m_min[i] || tempC - 4);
        const rainChance = daily.precipitation_probability_max[i] || 0;
        const wind = daily.wind_speed_10m_max[i] || windSpeed;

        let sprayAdvisory = 'Ideal for foliar spraying (low wind)';
        let harvestAdvisory = 'Safe for harvesting & field drying';
        let irrigationAdvisory = 'Normal irrigation';

        if (rainChance > 50) {
          sprayAdvisory = 'Avoid chemical spraying (Rain will wash chemicals)';
          harvestAdvisory = 'Postpone harvest operations & protect crops';
          irrigationAdvisory = 'Hold off on irrigation (Rain expected)';
        } else if (maxT > 35) {
          sprayAdvisory = 'Spray early morning to avoid evaporation';
          irrigationAdvisory = 'Irrigate fields during cooler hours';
        }

        forecast.push({
          day: `${formatDayName(daily.time[i], i)} (${daily.time[i].split('-')[2]})`,
          date: formatDateShort(daily.time[i]),
          high: maxT,
          low: minT,
          icon: dDetails.icon,
          condition: dDetails.condition,
          humidity: humidity,
          wind: `${Math.round(wind)} km/h`,
          rainChance: `${rainChance}%`,
          sprayAdvisory,
          harvestAdvisory,
          irrigationAdvisory
        });
      }
    }

    const liveWeatherData = {
      location: locationName,
      coordinates: `${lat}° N, ${lon}° E`,
      station: 'Live Open-Meteo Global Satellite & Agromet Station',
      current: {
        temp: tempC,
        condition: curDetails.condition,
        icon: curDetails.icon,
        humidity,
        wind: windSpeed,
        windUnit: 'km/h',
        windDirection: 'ENE',
        rainfall,
        uvIndex: 6,
        dewPoint: Math.round(tempC - (100 - humidity) / 5),
        pressure,
        soilMoistureEvapRate: `${(tempC * 0.12).toFixed(1)} mm/day`,
        spraySuitability,
        irrigationAdvice
      },
      hourlyForecast: hourlyForecast.length ? hourlyForecast : db.getWeather().hourlyForecast,
      forecast: forecast.length ? forecast : db.getWeather().forecast
    };

    WEATHER_CACHE.set(cacheKey, { timestamp: Date.now(), data: liveWeatherData });

    return res.json(liveWeatherData);

  } catch (err) {
    console.warn('[Weather API] Open-Meteo fetch failed or timed out. Using fallback weather store:', err.message);
    const fallback = db.getWeather();
    return res.json(fallback);
  }
};
