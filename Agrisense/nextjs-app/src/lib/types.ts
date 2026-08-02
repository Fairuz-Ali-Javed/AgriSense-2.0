// ============================================================
// Soil Health Detail — Core Type Definitions
// ============================================================

/** Raw reading from a single IoT soil sensor */
export interface SensorReading {
  pH: number;
  moisture: number;       // percentage (0-100)
  nitrogen: number;       // kg/ha
  phosphorus: number;     // kg/ha
  potassium: number;      // kg/ha
  temperature: number;    // °C (soil temperature)
  timestamp: string;      // ISO 8601
}

/** Full IoT sensor device payload */
export interface SensorDevice {
  sensorId: string;
  deviceType: string;
  location: { lat: number; lng: number };
  status: 'active' | 'offline' | 'maintenance';
  batteryLevel: number;         // 0-100
  signalStrength: number;       // dBm
  firmwareVersion: string;
  calibrationDate: string;
  lastReading: SensorReading;
  readings24h: SensorReading[]; // last 24 hours
}

/** Result from the soil-health API */
export interface SoilHealthResult {
  reading: SensorReading;
  nearestSensorId: string | null;
  sensorDistance: number;        // km
  isRegionalAverage: boolean;
  dataFreshness: 'live' | 'recent' | 'stale';
  sensorStatus?: 'active' | 'offline' | 'maintenance';
  readings24h: SensorReading[];
  locationName: string;
}

/** Ideal growing conditions for a single crop */
export interface CropRequirements {
  name: string;
  nameHi: string;               // Hindi name
  icon: string;                  // emoji
  season: string;
  seasonHi: string;
  idealPh: [number, number];
  idealMoisture: [number, number];
  idealNitrogen: [number, number];
  idealPhosphorus: [number, number];
  idealPotassium: [number, number];
  idealTemperature: [number, number];
}

/** A single crop recommendation */
export interface CropRecommendation {
  crop: CropRequirements;
  suitabilityScore: number;     // 0-100
  matchDetails: {
    ph: 'ideal' | 'acceptable' | 'poor';
    moisture: 'ideal' | 'acceptable' | 'poor';
    nitrogen: 'ideal' | 'acceptable' | 'poor';
    phosphorus: 'ideal' | 'acceptable' | 'poor';
    potassium: 'ideal' | 'acceptable' | 'poor';
  };
}

/** Alert severity levels */
export type AlertSeverity = 'critical' | 'warning' | 'info';

/** A soil health alert */
export interface SoilAlert {
  id: string;
  severity: AlertSeverity;
  metric: string;
  title: string;
  titleHi: string;
  message: string;
  messageHi: string;
  currentValue: number;
  idealRange: [number, number];
  unit: string;
}

/** Actionable advice item */
export interface AdviceItem {
  id: string;
  category: 'fertilizer' | 'irrigation' | 'soil_amendment' | 'general';
  priority: 'high' | 'medium' | 'low';
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  icon: string;
}

/** Complete analysis result from the recommendation engine */
export interface AnalysisResult {
  healthScore: number;           // 0-100
  healthGrade: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
  crops: CropRecommendation[];   // top 3
  alerts: SoilAlert[];
  advice: AdviceItem[];
  summary: string;
  summaryHi: string;
}

/** App language */
export type Language = 'en' | 'hi';

/** App state machine */
export type AppState = 'idle' | 'locating' | 'loading' | 'dashboard' | 'error';

/** Location data */
export interface LocationData {
  lat: number;
  lng: number;
  name?: string;
}
