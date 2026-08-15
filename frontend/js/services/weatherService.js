/**
 * AgriSense — Weather Service
 *
 * Fetches current weather, hourly timeline, and 7-day predictive forecast from the backend API.
 */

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

export async function fetchWeather() {
  try {
    const raw = await api.get('/weather');
    return normalizeWeather(raw);
  } catch (err) {
    console.warn('[weatherService] API fallback to local data:', err.message);
    return normalizeWeather(weatherData);
  }
}
