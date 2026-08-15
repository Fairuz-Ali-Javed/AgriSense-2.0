// ============================================================
// Soil Health Detail — Mock IoT Sensor Data & Crop Database
// ============================================================

import { SensorDevice, SensorReading, CropRequirements } from './types';

// ---- Utility: Generate realistic time-series sensor readings ----

function randomInRange(min: number, max: number, decimals = 1): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function generateReading(base: Omit<SensorReading, 'timestamp'>, hoursAgo: number): SensorReading {
  const ts = new Date(Date.now() - hoursAgo * 3600000).toISOString();
  // Add slight variation for realistic time-series
  const drift = () => randomInRange(-0.05, 0.05, 3);
  return {
    pH: parseFloat((base.pH + base.pH * drift()).toFixed(1)),
    moisture: parseFloat(Math.max(0, Math.min(100, base.moisture + base.moisture * drift() * 3)).toFixed(1)),
    nitrogen: Math.round(Math.max(0, base.nitrogen + base.nitrogen * drift() * 2)),
    phosphorus: Math.round(Math.max(0, base.phosphorus + base.phosphorus * drift() * 2)),
    potassium: Math.round(Math.max(0, base.potassium + base.potassium * drift() * 2)),
    temperature: parseFloat((base.temperature + randomInRange(-1.5, 1.5)).toFixed(1)),
    timestamp: ts,
  };
}

function generate24hReadings(base: Omit<SensorReading, 'timestamp'>): SensorReading[] {
  return Array.from({ length: 24 }, (_, i) => generateReading(base, 23 - i));
}

// ---- Mock Sensor Fleet (50+ sensors across India) ----

const sensorBases: Array<{
  id: string;
  lat: number;
  lng: number;
  status: 'active' | 'offline' | 'maintenance';
  battery: number;
  base: Omit<SensorReading, 'timestamp'>;
}> = [
  // Punjab
  { id: 'SENS-PB-001', lat: 30.7333, lng: 76.7794, status: 'active', battery: 92, base: { pH: 7.8, moisture: 55, nitrogen: 310, phosphorus: 52, potassium: 210, temperature: 28 } },
  { id: 'SENS-PB-002', lat: 31.3260, lng: 75.5762, status: 'active', battery: 85, base: { pH: 7.5, moisture: 48, nitrogen: 290, phosphorus: 48, potassium: 195, temperature: 27 } },
  { id: 'SENS-PB-003', lat: 30.2110, lng: 74.9455, status: 'active', battery: 78, base: { pH: 8.0, moisture: 42, nitrogen: 270, phosphorus: 40, potassium: 180, temperature: 30 } },
  { id: 'SENS-PB-004', lat: 31.6340, lng: 74.8723, status: 'active', battery: 88, base: { pH: 7.6, moisture: 50, nitrogen: 300, phosphorus: 50, potassium: 200, temperature: 26 } },
  // Haryana
  { id: 'SENS-HR-001', lat: 29.0588, lng: 76.0856, status: 'active', battery: 91, base: { pH: 7.9, moisture: 40, nitrogen: 260, phosphorus: 38, potassium: 175, temperature: 31 } },
  { id: 'SENS-HR-002', lat: 28.4595, lng: 77.0266, status: 'active', battery: 73, base: { pH: 8.1, moisture: 35, nitrogen: 240, phosphorus: 35, potassium: 160, temperature: 32 } },
  { id: 'SENS-HR-003', lat: 29.3909, lng: 76.9635, status: 'maintenance', battery: 45, base: { pH: 7.7, moisture: 38, nitrogen: 250, phosphorus: 36, potassium: 165, temperature: 30 } },
  // Uttar Pradesh
  { id: 'SENS-UP-001', lat: 26.8467, lng: 80.9462, status: 'active', battery: 87, base: { pH: 7.2, moisture: 52, nitrogen: 280, phosphorus: 45, potassium: 190, temperature: 29 } },
  { id: 'SENS-UP-002', lat: 27.1767, lng: 78.0081, status: 'active', battery: 65, base: { pH: 7.4, moisture: 46, nitrogen: 260, phosphorus: 42, potassium: 185, temperature: 30 } },
  { id: 'SENS-UP-003', lat: 25.3176, lng: 82.9739, status: 'active', battery: 94, base: { pH: 6.8, moisture: 58, nitrogen: 300, phosphorus: 55, potassium: 220, temperature: 28 } },
  { id: 'SENS-UP-004', lat: 28.6692, lng: 77.4538, status: 'offline', battery: 12, base: { pH: 7.6, moisture: 44, nitrogen: 255, phosphorus: 40, potassium: 170, temperature: 31 } },
  { id: 'SENS-UP-005', lat: 26.4499, lng: 80.3319, status: 'active', battery: 82, base: { pH: 7.0, moisture: 50, nitrogen: 275, phosphorus: 48, potassium: 195, temperature: 29 } },
  // Madhya Pradesh
  { id: 'SENS-MP-001', lat: 23.2599, lng: 77.4126, status: 'active', battery: 90, base: { pH: 6.5, moisture: 45, nitrogen: 240, phosphorus: 35, potassium: 165, temperature: 27 } },
  { id: 'SENS-MP-002', lat: 22.7196, lng: 75.8577, status: 'active', battery: 76, base: { pH: 6.8, moisture: 48, nitrogen: 260, phosphorus: 40, potassium: 175, temperature: 28 } },
  { id: 'SENS-MP-003', lat: 24.5854, lng: 80.8322, status: 'active', battery: 83, base: { pH: 7.1, moisture: 42, nitrogen: 250, phosphorus: 38, potassium: 170, temperature: 29 } },
  // Maharashtra
  { id: 'SENS-MH-001', lat: 19.0760, lng: 72.8777, status: 'active', battery: 78, base: { pH: 6.5, moisture: 42, nitrogen: 220, phosphorus: 32, potassium: 155, temperature: 30 } },
  { id: 'SENS-MH-002', lat: 18.5204, lng: 73.8567, status: 'active', battery: 95, base: { pH: 6.2, moisture: 38, nitrogen: 200, phosphorus: 28, potassium: 140, temperature: 29 } },
  { id: 'SENS-MH-003', lat: 21.1458, lng: 79.0882, status: 'active', battery: 81, base: { pH: 6.7, moisture: 45, nitrogen: 235, phosphorus: 35, potassium: 160, temperature: 28 } },
  { id: 'SENS-MH-004', lat: 20.0063, lng: 73.7800, status: 'offline', battery: 8, base: { pH: 6.4, moisture: 40, nitrogen: 215, phosphorus: 30, potassium: 148, temperature: 31 } },
  // Rajasthan
  { id: 'SENS-RJ-001', lat: 26.9124, lng: 75.7873, status: 'active', battery: 70, base: { pH: 8.2, moisture: 22, nitrogen: 150, phosphorus: 20, potassium: 120, temperature: 35 } },
  { id: 'SENS-RJ-002', lat: 26.2389, lng: 73.0243, status: 'active', battery: 55, base: { pH: 8.5, moisture: 15, nitrogen: 120, phosphorus: 15, potassium: 100, temperature: 38 } },
  { id: 'SENS-RJ-003', lat: 24.5854, lng: 73.7125, status: 'active', battery: 88, base: { pH: 7.8, moisture: 28, nitrogen: 180, phosphorus: 25, potassium: 140, temperature: 33 } },
  // Gujarat
  { id: 'SENS-GJ-001', lat: 23.0225, lng: 72.5714, status: 'active', battery: 86, base: { pH: 7.5, moisture: 32, nitrogen: 200, phosphorus: 30, potassium: 150, temperature: 32 } },
  { id: 'SENS-GJ-002', lat: 21.1702, lng: 72.8311, status: 'active', battery: 79, base: { pH: 7.8, moisture: 35, nitrogen: 210, phosphorus: 32, potassium: 155, temperature: 31 } },
  // Karnataka
  { id: 'SENS-KA-001', lat: 12.9716, lng: 77.5946, status: 'active', battery: 93, base: { pH: 5.8, moisture: 55, nitrogen: 250, phosphorus: 40, potassium: 180, temperature: 25 } },
  { id: 'SENS-KA-002', lat: 15.3647, lng: 75.1240, status: 'active', battery: 84, base: { pH: 6.2, moisture: 48, nitrogen: 230, phosphorus: 35, potassium: 165, temperature: 27 } },
  { id: 'SENS-KA-003', lat: 14.6819, lng: 75.0010, status: 'active', battery: 71, base: { pH: 6.0, moisture: 52, nitrogen: 240, phosphorus: 38, potassium: 172, temperature: 26 } },
  // Tamil Nadu
  { id: 'SENS-TN-001', lat: 11.1271, lng: 78.6569, status: 'active', battery: 89, base: { pH: 6.8, moisture: 50, nitrogen: 220, phosphorus: 35, potassium: 160, temperature: 28 } },
  { id: 'SENS-TN-002', lat: 10.7905, lng: 78.7047, status: 'active', battery: 77, base: { pH: 7.0, moisture: 55, nitrogen: 240, phosphorus: 40, potassium: 175, temperature: 27 } },
  { id: 'SENS-TN-003', lat: 9.9252, lng: 78.1198, status: 'maintenance', battery: 40, base: { pH: 6.5, moisture: 60, nitrogen: 260, phosphorus: 45, potassium: 185, temperature: 26 } },
  // Andhra Pradesh / Telangana
  { id: 'SENS-AP-001', lat: 17.3850, lng: 78.4867, status: 'active', battery: 91, base: { pH: 7.2, moisture: 40, nitrogen: 230, phosphorus: 35, potassium: 160, temperature: 30 } },
  { id: 'SENS-AP-002', lat: 15.8281, lng: 78.0373, status: 'active', battery: 68, base: { pH: 7.5, moisture: 35, nitrogen: 210, phosphorus: 30, potassium: 150, temperature: 31 } },
  // West Bengal
  { id: 'SENS-WB-001', lat: 22.9868, lng: 87.8550, status: 'active', battery: 87, base: { pH: 5.5, moisture: 65, nitrogen: 280, phosphorus: 50, potassium: 200, temperature: 27 } },
  { id: 'SENS-WB-002', lat: 23.2324, lng: 87.0619, status: 'active', battery: 74, base: { pH: 5.8, moisture: 62, nitrogen: 270, phosphorus: 48, potassium: 195, temperature: 28 } },
  // Odisha
  { id: 'SENS-OD-001', lat: 20.2961, lng: 85.8245, status: 'active', battery: 82, base: { pH: 5.5, moisture: 60, nitrogen: 255, phosphorus: 42, potassium: 185, temperature: 28 } },
  { id: 'SENS-OD-002', lat: 21.4934, lng: 83.9812, status: 'active', battery: 69, base: { pH: 5.8, moisture: 55, nitrogen: 245, phosphorus: 38, potassium: 175, temperature: 29 } },
  // Kerala
  { id: 'SENS-KL-001', lat: 10.8505, lng: 76.2711, status: 'active', battery: 96, base: { pH: 5.0, moisture: 70, nitrogen: 300, phosphorus: 55, potassium: 220, temperature: 25 } },
  { id: 'SENS-KL-002', lat: 9.9312, lng: 76.2673, status: 'active', battery: 88, base: { pH: 5.2, moisture: 68, nitrogen: 290, phosphorus: 52, potassium: 210, temperature: 26 } },
  // Assam
  { id: 'SENS-AS-001', lat: 26.1445, lng: 91.7362, status: 'active', battery: 80, base: { pH: 5.0, moisture: 72, nitrogen: 310, phosphorus: 55, potassium: 225, temperature: 25 } },
  { id: 'SENS-AS-002', lat: 26.7509, lng: 94.2037, status: 'active', battery: 63, base: { pH: 5.3, moisture: 68, nitrogen: 295, phosphorus: 50, potassium: 215, temperature: 26 } },
  // Bihar
  { id: 'SENS-BR-001', lat: 25.6093, lng: 85.1376, status: 'active', battery: 75, base: { pH: 6.8, moisture: 55, nitrogen: 280, phosphorus: 48, potassium: 200, temperature: 28 } },
  { id: 'SENS-BR-002', lat: 25.2425, lng: 86.9842, status: 'active', battery: 81, base: { pH: 7.0, moisture: 52, nitrogen: 270, phosphorus: 45, potassium: 190, temperature: 29 } },
  // Chhattisgarh
  { id: 'SENS-CG-001', lat: 21.2514, lng: 81.6296, status: 'active', battery: 84, base: { pH: 5.8, moisture: 55, nitrogen: 240, phosphorus: 38, potassium: 170, temperature: 28 } },
  // Jharkhand
  { id: 'SENS-JH-001', lat: 23.3441, lng: 85.3096, status: 'active', battery: 72, base: { pH: 5.5, moisture: 50, nitrogen: 220, phosphorus: 32, potassium: 155, temperature: 27 } },
  // Uttarakhand
  { id: 'SENS-UK-001', lat: 30.0668, lng: 79.0193, status: 'active', battery: 90, base: { pH: 6.5, moisture: 58, nitrogen: 270, phosphorus: 45, potassium: 185, temperature: 22 } },
  { id: 'SENS-UK-002', lat: 30.3165, lng: 78.0322, status: 'active', battery: 86, base: { pH: 6.2, moisture: 62, nitrogen: 280, phosphorus: 48, potassium: 190, temperature: 20 } },
  // Himachal Pradesh
  { id: 'SENS-HP-001', lat: 31.1048, lng: 77.1734, status: 'active', battery: 92, base: { pH: 6.0, moisture: 60, nitrogen: 260, phosphorus: 42, potassium: 180, temperature: 18 } },
  // Jammu & Kashmir
  { id: 'SENS-JK-001', lat: 34.0837, lng: 74.7973, status: 'active', battery: 85, base: { pH: 6.5, moisture: 55, nitrogen: 250, phosphorus: 40, potassium: 175, temperature: 16 } },
  // Goa
  { id: 'SENS-GA-001', lat: 15.2993, lng: 74.1240, status: 'active', battery: 94, base: { pH: 5.5, moisture: 65, nitrogen: 240, phosphorus: 38, potassium: 168, temperature: 28 } },
  // Tripura
  { id: 'SENS-TR-001', lat: 23.9408, lng: 91.9882, status: 'active', battery: 67, base: { pH: 5.2, moisture: 70, nitrogen: 285, phosphorus: 50, potassium: 205, temperature: 27 } },
];

// Build full sensor device objects
export const MOCK_SENSORS: SensorDevice[] = sensorBases.map((s) => {
  const readings24h = generate24hReadings(s.base);
  return {
    sensorId: s.id,
    deviceType: 'SoilProbe-v3',
    location: { lat: s.lat, lng: s.lng },
    status: s.status,
    batteryLevel: s.battery,
    signalStrength: randomInRange(-90, -40, 0),
    firmwareVersion: '3.2.1',
    calibrationDate: '2026-06-15T00:00:00Z',
    lastReading: readings24h[readings24h.length - 1],
    readings24h,
  };
});

// ---- Regional Averages (fallback when no sensor is nearby) ----
export const REGIONAL_AVERAGES: Record<string, Omit<SensorReading, 'timestamp'>> = {
  'north': { pH: 7.5, moisture: 42, nitrogen: 260, phosphorus: 40, potassium: 180, temperature: 29 },
  'south': { pH: 6.2, moisture: 52, nitrogen: 240, phosphorus: 38, potassium: 170, temperature: 27 },
  'east': { pH: 5.8, moisture: 60, nitrogen: 270, phosphorus: 45, potassium: 190, temperature: 27 },
  'west': { pH: 7.2, moisture: 35, nitrogen: 210, phosphorus: 30, potassium: 150, temperature: 31 },
  'central': { pH: 6.8, moisture: 45, nitrogen: 245, phosphorus: 36, potassium: 168, temperature: 28 },
  'northeast': { pH: 5.2, moisture: 68, nitrogen: 290, phosphorus: 50, potassium: 210, temperature: 25 },
  'default': { pH: 6.8, moisture: 45, nitrogen: 250, phosphorus: 38, potassium: 175, temperature: 28 },
};

/** Determine region from lat/lng */
export function getRegion(lat: number, lng: number): string {
  if (lat > 28) return 'north';
  if (lat < 15) return 'south';
  if (lng > 85) return 'east';
  if (lng < 73) return 'west';
  if (lat > 24 && lat <= 28 && lng > 73 && lng <= 85) return 'central';
  if (lat > 24 && lng > 88) return 'northeast';
  return 'default';
}

// ---- Crop Requirements Database ----

export const CROP_DATABASE: CropRequirements[] = [
  {
    name: 'Rice', nameHi: 'धान', icon: '🌾',
    season: 'Kharif (Jun-Nov)', seasonHi: 'खरीफ (जून-नवम्बर)',
    idealPh: [5.5, 7.0], idealMoisture: [50, 80], idealNitrogen: [250, 350],
    idealPhosphorus: [40, 60], idealPotassium: [150, 250], idealTemperature: [22, 32],
  },
  {
    name: 'Wheat', nameHi: 'गेहूं', icon: '🌾',
    season: 'Rabi (Nov-Apr)', seasonHi: 'रबी (नवम्बर-अप्रैल)',
    idealPh: [6.0, 7.5], idealMoisture: [35, 55], idealNitrogen: [220, 320],
    idealPhosphorus: [35, 55], idealPotassium: [140, 220], idealTemperature: [15, 25],
  },
  {
    name: 'Maize', nameHi: 'मक्का', icon: '🌽',
    season: 'Kharif (Jun-Sep)', seasonHi: 'खरीफ (जून-सितम्बर)',
    idealPh: [5.8, 7.0], idealMoisture: [40, 60], idealNitrogen: [200, 300],
    idealPhosphorus: [30, 50], idealPotassium: [130, 210], idealTemperature: [21, 30],
  },
  {
    name: 'Cotton', nameHi: 'कपास', icon: '🏵️',
    season: 'Kharif (Apr-Oct)', seasonHi: 'खरीफ (अप्रैल-अक्टूबर)',
    idealPh: [6.0, 8.0], idealMoisture: [35, 55], idealNitrogen: [180, 280],
    idealPhosphorus: [25, 45], idealPotassium: [120, 200], idealTemperature: [25, 35],
  },
  {
    name: 'Sugarcane', nameHi: 'गन्ना', icon: '🎋',
    season: 'Year-round', seasonHi: 'पूरे साल',
    idealPh: [6.0, 7.5], idealMoisture: [45, 70], idealNitrogen: [250, 350],
    idealPhosphorus: [40, 60], idealPotassium: [160, 250], idealTemperature: [24, 34],
  },
  {
    name: 'Soybean', nameHi: 'सोयाबीन', icon: '🫘',
    season: 'Kharif (Jun-Oct)', seasonHi: 'खरीफ (जून-अक्टूबर)',
    idealPh: [6.0, 7.0], idealMoisture: [40, 60], idealNitrogen: [180, 260],
    idealPhosphorus: [30, 50], idealPotassium: [140, 200], idealTemperature: [20, 30],
  },
  {
    name: 'Groundnut', nameHi: 'मूंगफली', icon: '🥜',
    season: 'Kharif (Jun-Oct)', seasonHi: 'खरीफ (जून-अक्टूबर)',
    idealPh: [5.5, 7.0], idealMoisture: [35, 55], idealNitrogen: [150, 250],
    idealPhosphorus: [25, 45], idealPotassium: [120, 200], idealTemperature: [25, 35],
  },
  {
    name: 'Mustard', nameHi: 'सरसों', icon: '🌼',
    season: 'Rabi (Oct-Mar)', seasonHi: 'रबी (अक्टूबर-मार्च)',
    idealPh: [6.0, 7.5], idealMoisture: [30, 50], idealNitrogen: [180, 260],
    idealPhosphorus: [25, 45], idealPotassium: [120, 190], idealTemperature: [15, 25],
  },
  {
    name: 'Potato', nameHi: 'आलू', icon: '🥔',
    season: 'Rabi (Oct-Mar)', seasonHi: 'रबी (अक्टूबर-मार्च)',
    idealPh: [5.0, 6.5], idealMoisture: [50, 70], idealNitrogen: [200, 300],
    idealPhosphorus: [35, 55], idealPotassium: [150, 240], idealTemperature: [15, 22],
  },
  {
    name: 'Tomato', nameHi: 'टमाटर', icon: '🍅',
    season: 'Year-round', seasonHi: 'पूरे साल',
    idealPh: [5.5, 7.0], idealMoisture: [45, 65], idealNitrogen: [200, 300],
    idealPhosphorus: [35, 55], idealPotassium: [150, 230], idealTemperature: [20, 30],
  },
  {
    name: 'Onion', nameHi: 'प्याज', icon: '🧅',
    season: 'Rabi (Nov-Apr)', seasonHi: 'रबी (नवम्बर-अप्रैल)',
    idealPh: [6.0, 7.0], idealMoisture: [40, 60], idealNitrogen: [180, 260],
    idealPhosphorus: [30, 50], idealPotassium: [130, 200], idealTemperature: [18, 28],
  },
  {
    name: 'Chilli', nameHi: 'मिर्च', icon: '🌶️',
    season: 'Kharif (Jun-Oct)', seasonHi: 'खरीफ (जून-अक्टूबर)',
    idealPh: [6.0, 7.0], idealMoisture: [40, 60], idealNitrogen: [180, 280],
    idealPhosphorus: [30, 50], idealPotassium: [130, 210], idealTemperature: [22, 32],
  },
  {
    name: 'Turmeric', nameHi: 'हल्दी', icon: '🟡',
    season: 'Kharif (May-Jan)', seasonHi: 'खरीफ (मई-जनवरी)',
    idealPh: [5.5, 7.0], idealMoisture: [50, 70], idealNitrogen: [220, 300],
    idealPhosphorus: [35, 55], idealPotassium: [150, 230], idealTemperature: [20, 30],
  },
  {
    name: 'Tea', nameHi: 'चाय', icon: '🍵',
    season: 'Year-round', seasonHi: 'पूरे साल',
    idealPh: [4.5, 5.5], idealMoisture: [60, 80], idealNitrogen: [280, 380],
    idealPhosphorus: [45, 65], idealPotassium: [180, 260], idealTemperature: [18, 28],
  },
  {
    name: 'Banana', nameHi: 'केला', icon: '🍌',
    season: 'Year-round', seasonHi: 'पूरे साल',
    idealPh: [5.5, 7.0], idealMoisture: [55, 75], idealNitrogen: [250, 350],
    idealPhosphorus: [40, 60], idealPotassium: [200, 300], idealTemperature: [24, 33],
  },
  {
    name: 'Mango', nameHi: 'आम', icon: '🥭',
    season: 'Summer (Mar-Jun)', seasonHi: 'गर्मी (मार्च-जून)',
    idealPh: [5.5, 7.5], idealMoisture: [35, 55], idealNitrogen: [200, 280],
    idealPhosphorus: [30, 50], idealPotassium: [140, 220], idealTemperature: [24, 35],
  },
];
