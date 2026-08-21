
import { api } from './api.js';
import { soilData } from '../data/soil.js';

export async function fetchSensorData(sensorId = 'SN-AX12B7') {
  try {
    return await api.get(`/sensor/${sensorId}`);
  } catch (err) {
    console.warn('[sensorService] API fallback to local data:', err.message);
    return {
      ...soilData,
      sensorId: sensorId
    };
  }
}

export async function fetchUserSensors() {
  try {
    return await api.get('/sensors');
  } catch (err) {
    console.warn('[sensorService] API fallback to local data:', err.message);
    const mockSensors = [
      { id: 'SN-AX12B7', name: 'North Field Sensor', location: 'Plot 3, North Farm', crop: 'Wheat', status: 'online', battery: 88, lastSync: 'Just now', moisture: 23, temp: 24, ph: 6.8 },
      { id: 'SN-BY34C9', name: 'South Orchard Sensor', location: 'Plot 1, South Farm', crop: 'Rice (Paddy)', status: 'online', battery: 94, lastSync: '14 Aug 2025, 10:15 AM', moisture: 34, temp: 27, ph: 6.2 },
      { id: 'SN-CZ56D1', name: 'Greenhouse Sensor #1', location: 'Greenhouse A', crop: 'Tomato / Vegetable', status: 'warning', battery: 32, lastSync: '14 Aug 2025, 08:45 AM', moisture: 21, temp: 25, ph: 6.5 },
      { id: 'SN-DW78E3', name: 'East Field Sensor', location: 'Plot 5, East Farm', crop: 'Maize', status: 'offline', battery: 0, lastSync: '12 Aug 2025, 04:20 PM', moisture: 18, temp: 30, ph: 5.8 },
      { id: 'SN-GH78F4', name: 'Greenhouse Polyhouse #2', location: 'Greenhouse B, Central Polyhouse', crop: 'Capsicum / Bell Pepper', status: 'online', battery: 96, lastSync: 'Just now', moisture: 28, temp: 23, ph: 6.4 },
      { id: 'SN-PL90K2', name: 'West Plateau Sensor', location: 'Plot 8, West Plateau', crop: 'Cotton', status: 'online', battery: 82, lastSync: 'Just now', moisture: 16, temp: 32, ph: 7.8 },
      { id: 'SN-VR45M8', name: 'Riverside Alluvial Sensor', location: 'Plot 2, River Basin East', crop: 'Sugarcane', status: 'online', battery: 91, lastSync: 'Just now', moisture: 36, temp: 26, ph: 7.0 }
    ];
    let localSensors = [];
    try {
      localSensors = JSON.parse(localStorage.getItem('agrisense_local_sensors') || '[]');
    } catch (e) {}
    const uniqueLocal = localSensors.filter(ls => !mockSensors.some(ms => ms.id.toUpperCase() === ls.id.toUpperCase()));
    return [...uniqueLocal, ...mockSensors];
  }
}

export async function addSensor(sensor) {
  try {
    return await api.post('/sensors', sensor);
  } catch (err) {
    console.warn('[sensorService] API fallback to local storage for addSensor:', err.message);
    let localSensors = [];
    try {
      localSensors = JSON.parse(localStorage.getItem('agrisense_local_sensors') || '[]');
    } catch (e) {}
    const exists = localSensors.some(ls => ls.id.toUpperCase() === sensor.id.toUpperCase());
    if (!exists) {
      localSensors.unshift(sensor);
      localStorage.setItem('agrisense_local_sensors', JSON.stringify(localSensors));
    }
    return sensor;
  }
}
