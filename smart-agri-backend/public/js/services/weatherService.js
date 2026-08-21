
import { api } from './api.js';
import { weatherData } from '../data/weather.js';

function normalizeWeather(raw = {}) {
  const current = raw.current || {};
  return {
    location: raw.location || 'Kanpur, Uttar Pradesh',
    coordinates: raw.coordinates || '26.4499° N, 80.3319° E',
    station: raw.station || 'Agromet Doppler Telemetry Station #04',
    current: {
      temp: current.temp ?? raw.currentTemp ?? 32,
      condition: current.condition ?? raw.condition ?? 'Partly Cloudy',
      icon: current.icon ?? raw.icon ?? 'cloud-sun',
      humidity: current.humidity ?? raw.humidity ?? 62,
      wind: current.wind ?? raw.windSpeed ?? 12,
      rainfall: current.rainfall ?? raw.rainfall ?? 0,
      uvIndex: current.uvIndex ?? 7,
      dewPoint: current.dewPoint ?? 22,
      pressure: current.pressure ?? '1012 hPa',
      soilMoistureEvapRate: current.soilMoistureEvapRate ?? '3.8 mm/day',
      spraySuitability: current.spraySuitability ?? 'Optimal (Low drift risk)',
      irrigationAdvice: current.irrigationAdvice ?? 'Normal irrigation cycle',
    },
    hourlyForecast: raw.hourlyForecast || [],
    forecast: raw.forecast || [],
  };
}

const DISTRICT_COORDS = {
  'Kanpur, Uttar Pradesh': { lat: 26.4499, lon: 80.3319 },
  'Lucknow, Uttar Pradesh': { lat: 26.8467, lon: 80.9462 },
  'Agra, Uttar Pradesh': { lat: 27.1767, lon: 78.0081 },
  'Varanasi, Uttar Pradesh': { lat: 25.3176, lon: 82.9739 },
  'Meerut, Uttar Pradesh': { lat: 28.9845, lon: 77.7064 },
  'Indore, Madhya Pradesh': { lat: 22.7196, lon: 75.8577 },
  'Ludhiana, Punjab': { lat: 30.9010, lon: 75.8573 },
};

export async function fetchWeather(location = 'Kanpur, Uttar Pradesh') {
  try {
    const coords = DISTRICT_COORDS[location] || { lat: 26.4499, lon: 80.3319 };
    const raw = await api.get('/weather', {
      location,
      lat: coords.lat,
      lon: coords.lon,
    });
    return normalizeWeather(raw);
  } catch (err) {
    console.warn('[weatherService] API fallback to local data:', err.message);
    return normalizeWeather(weatherData);
  }
}

