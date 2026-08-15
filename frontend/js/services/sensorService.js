/**
 * AgriSense — Sensor Service
 *
 * Provides sensor telemetry and connection status from the backend API.
 */

import { api } from './api.js';
import { soilData } from '../data/soil.js';

export async function fetchSensorData(sensorId = 'SN-AX12B7') {
  try {
    return await api.get(`/sensor/${sensorId}`);
  } catch (err) {
    console.warn('[sensorService] API fallback to local data:', err.message);
    return soilData;
  }
}

export async function fetchUserSensors() {
  try {
    return await api.get('/sensors');
  } catch (err) {
    console.warn('[sensorService] API fallback to local data:', err.message);
    return [
      { id: 'SN-AX12B7', name: 'North Field Sensor', location: 'Plot 3, North Farm', crop: 'Wheat', status: 'online', battery: 88, lastSync: '14 Aug 2025, 10:30 AM', moisture: 23, temp: 28, ph: 6.8 },
      { id: 'SN-BY34C9', name: 'South Orchard Sensor', location: 'Plot 1, South Farm', crop: 'Rice (Paddy)', status: 'online', battery: 94, lastSync: '14 Aug 2025, 10:15 AM', moisture: 31, temp: 29, ph: 6.2 },
    ];
  }
}
