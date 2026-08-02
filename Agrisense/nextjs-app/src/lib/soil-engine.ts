// ============================================================
// Soil Health Detail — Core Soil Analysis & Recommendation Engine
// ============================================================

import {
  SensorReading,
  SoilHealthResult,
  CropRecommendation,
  SoilAlert,
  AdviceItem,
  AnalysisResult,
  CropRequirements,
} from './types';
import { MOCK_SENSORS, REGIONAL_AVERAGES, CROP_DATABASE, getRegion } from './mock-data';

// ---- Haversine Distance (km) ----
function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ---- Fetch Soil Data from Nearest Sensor ----
export function fetchSoilData(lat: number, lng: number): SoilHealthResult {
  const SEARCH_RADIUS_KM = 50; // 50km search radius

  // Find all sensors within range, sorted by distance
  const sensorsWithDistance = MOCK_SENSORS
    .map((sensor) => ({
      sensor,
      distance: haversineDistance(lat, lng, sensor.location.lat, sensor.location.lng),
    }))
    .filter((s) => s.distance <= SEARCH_RADIUS_KM)
    .sort((a, b) => a.distance - b.distance);

  // Find nearest active sensor
  const nearest = sensorsWithDistance.find((s) => s.sensor.status === 'active');

  if (nearest) {
    const freshness =
      nearest.distance < 5 ? 'live' : nearest.distance < 20 ? 'recent' : 'stale';

    return {
      reading: nearest.sensor.lastReading,
      nearestSensorId: nearest.sensor.sensorId,
      sensorDistance: parseFloat(nearest.distance.toFixed(1)),
      isRegionalAverage: false,
      dataFreshness: freshness as 'live' | 'recent' | 'stale',
      sensorStatus: nearest.sensor.status,
      readings24h: nearest.sensor.readings24h,
      locationName: '',
    };
  }

  // Fallback: regional average
  const region = getRegion(lat, lng);
  const avg = REGIONAL_AVERAGES[region] || REGIONAL_AVERAGES['default'];
  const now = new Date().toISOString();

  // Generate synthetic 24h readings from regional average
  const readings24h: SensorReading[] = Array.from({ length: 24 }, (_, i) => ({
    ...avg,
    timestamp: new Date(Date.now() - (23 - i) * 3600000).toISOString(),
    // Add some variation
    pH: parseFloat((avg.pH + (Math.random() - 0.5) * 0.4).toFixed(1)),
    moisture: parseFloat((avg.moisture + (Math.random() - 0.5) * 6).toFixed(1)),
  }));

  return {
    reading: { ...avg, timestamp: now },
    nearestSensorId: null,
    sensorDistance: -1,
    isRegionalAverage: true,
    dataFreshness: 'stale',
    readings24h,
    locationName: '',
  };
}

// ---- Health Score Calculation ----
function metricScore(value: number, ideal: [number, number], weight: number): number {
  const [min, max] = ideal;
  const mid = (min + max) / 2;
  const range = max - min;

  if (value >= min && value <= max) {
    // Within ideal — score 80-100 based on distance from center
    const distFromMid = Math.abs(value - mid);
    return weight * (100 - (distFromMid / (range / 2)) * 20);
  }

  // Outside ideal — score degrades linearly
  const overshoot = value < min ? min - value : value - max;
  const degradation = Math.min(overshoot / (range * 0.8), 1); // max 100% degradation
  return weight * Math.max(0, 80 - degradation * 80);
}

export function calculateHealthScore(reading: SensorReading): number {
  // Weights: pH (20%), Moisture (25%), N (20%), P (15%), K (20%)
  const pHScore = metricScore(reading.pH, [5.5, 7.5], 0.2);
  const moistureScore = metricScore(reading.moisture, [35, 65], 0.25);
  const nitrogenScore = metricScore(reading.nitrogen, [200, 320], 0.2);
  const phosphorusScore = metricScore(reading.phosphorus, [30, 55], 0.15);
  const potassiumScore = metricScore(reading.potassium, [140, 230], 0.2);

  return Math.round(pHScore + moistureScore + nitrogenScore + phosphorusScore + potassiumScore);
}

function getHealthGrade(score: number): 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical' {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Fair';
  if (score >= 30) return 'Poor';
  return 'Critical';
}

// ---- Crop Matching ----
function matchMetric(
  value: number,
  ideal: [number, number]
): 'ideal' | 'acceptable' | 'poor' {
  const [min, max] = ideal;
  const range = max - min;
  if (value >= min && value <= max) return 'ideal';
  const overshoot = value < min ? min - value : value - max;
  if (overshoot <= range * 0.3) return 'acceptable';
  return 'poor';
}

function cropSuitabilityScore(reading: SensorReading, crop: CropRequirements): number {
  const metrics = [
    { match: matchMetric(reading.pH, crop.idealPh), weight: 20 },
    { match: matchMetric(reading.moisture, crop.idealMoisture), weight: 25 },
    { match: matchMetric(reading.nitrogen, crop.idealNitrogen), weight: 20 },
    { match: matchMetric(reading.phosphorus, crop.idealPhosphorus), weight: 15 },
    { match: matchMetric(reading.potassium, crop.idealPotassium), weight: 20 },
  ];

  return metrics.reduce((sum, m) => {
    const s = m.match === 'ideal' ? 1 : m.match === 'acceptable' ? 0.6 : 0.2;
    return sum + s * m.weight;
  }, 0);
}

function getTopCrops(reading: SensorReading): CropRecommendation[] {
  return CROP_DATABASE
    .map((crop) => {
      const score = cropSuitabilityScore(reading, crop);
      return {
        crop,
        suitabilityScore: Math.round(score),
        matchDetails: {
          ph: matchMetric(reading.pH, crop.idealPh),
          moisture: matchMetric(reading.moisture, crop.idealMoisture),
          nitrogen: matchMetric(reading.nitrogen, crop.idealNitrogen),
          phosphorus: matchMetric(reading.phosphorus, crop.idealPhosphorus),
          potassium: matchMetric(reading.potassium, crop.idealPotassium),
        },
      };
    })
    .sort((a, b) => b.suitabilityScore - a.suitabilityScore)
    .slice(0, 3);
}

// ---- Alert Generation ----
function generateAlerts(reading: SensorReading): SoilAlert[] {
  const alerts: SoilAlert[] = [];
  let id = 0;

  // pH checks
  if (reading.pH < 4.5) {
    alerts.push({
      id: `alert-${id++}`, severity: 'critical', metric: 'pH',
      title: 'Critically Acidic Soil', titleHi: 'गंभीर रूप से अम्लीय मिट्टी',
      message: `pH is ${reading.pH} — extremely acidic. Crops will struggle to absorb nutrients.`,
      messageHi: `pH ${reading.pH} है — अत्यंत अम्लीय। फसलें पोषक तत्व अवशोषित नहीं कर पाएंगी।`,
      currentValue: reading.pH, idealRange: [5.5, 7.5], unit: 'pH',
    });
  } else if (reading.pH < 5.5) {
    alerts.push({
      id: `alert-${id++}`, severity: 'warning', metric: 'pH',
      title: 'Acidic Soil', titleHi: 'अम्लीय मिट्टी',
      message: `pH is ${reading.pH} — below optimal range. Consider adding lime.`,
      messageHi: `pH ${reading.pH} है — आदर्श सीमा से नीचे। चूना डालने पर विचार करें।`,
      currentValue: reading.pH, idealRange: [5.5, 7.5], unit: 'pH',
    });
  } else if (reading.pH > 8.5) {
    alerts.push({
      id: `alert-${id++}`, severity: 'critical', metric: 'pH',
      title: 'Critically Alkaline Soil', titleHi: 'गंभीर रूप से क्षारीय मिट्टी',
      message: `pH is ${reading.pH} — extremely alkaline. Nutrient lockout likely.`,
      messageHi: `pH ${reading.pH} है — अत्यंत क्षारीय। पोषक तत्व अवरुद्ध हो सकते हैं।`,
      currentValue: reading.pH, idealRange: [5.5, 7.5], unit: 'pH',
    });
  } else if (reading.pH > 7.5) {
    alerts.push({
      id: `alert-${id++}`, severity: 'warning', metric: 'pH',
      title: 'Alkaline Soil', titleHi: 'क्षारीय मिट्टी',
      message: `pH is ${reading.pH} — above optimal. Consider adding gypsum or sulfur.`,
      messageHi: `pH ${reading.pH} है — आदर्श से ऊपर। जिप्सम या सल्फर डालने पर विचार करें।`,
      currentValue: reading.pH, idealRange: [5.5, 7.5], unit: 'pH',
    });
  }

  // Moisture checks
  if (reading.moisture < 20) {
    alerts.push({
      id: `alert-${id++}`, severity: 'critical', metric: 'moisture',
      title: 'Critical Moisture Level', titleHi: 'गंभीर नमी स्तर',
      message: `Moisture at ${reading.moisture}% — soil is critically dry. Immediate irrigation needed.`,
      messageHi: `नमी ${reading.moisture}% — मिट्टी गंभीर रूप से सूखी है। तुरंत सिंचाई करें।`,
      currentValue: reading.moisture, idealRange: [35, 65], unit: '%',
    });
  } else if (reading.moisture < 35) {
    alerts.push({
      id: `alert-${id++}`, severity: 'warning', metric: 'moisture',
      title: 'Low Moisture', titleHi: 'कम नमी',
      message: `Moisture at ${reading.moisture}% — below optimal. Schedule irrigation.`,
      messageHi: `नमी ${reading.moisture}% — आदर्श से कम। सिंचाई की योजना बनाएं।`,
      currentValue: reading.moisture, idealRange: [35, 65], unit: '%',
    });
  } else if (reading.moisture > 80) {
    alerts.push({
      id: `alert-${id++}`, severity: 'warning', metric: 'moisture',
      title: 'Waterlogged Soil', titleHi: 'जलभराव',
      message: `Moisture at ${reading.moisture}% — risk of root rot. Improve drainage.`,
      messageHi: `नमी ${reading.moisture}% — जड़ सड़न का खतरा। जल निकासी सुधारें।`,
      currentValue: reading.moisture, idealRange: [35, 65], unit: '%',
    });
  }

  // Nitrogen checks
  if (reading.nitrogen < 150) {
    alerts.push({
      id: `alert-${id++}`, severity: 'critical', metric: 'nitrogen',
      title: 'Low Nitrogen', titleHi: 'कम नाइट्रोजन',
      message: `Nitrogen at ${reading.nitrogen} kg/ha — severely deficient. Apply urea or ammonium sulfate.`,
      messageHi: `नाइट्रोजन ${reading.nitrogen} kg/ha — गंभीर कमी। यूरिया या अमोनियम सल्फेट डालें।`,
      currentValue: reading.nitrogen, idealRange: [200, 320], unit: 'kg/ha',
    });
  } else if (reading.nitrogen < 200) {
    alerts.push({
      id: `alert-${id++}`, severity: 'warning', metric: 'nitrogen',
      title: 'Below Optimal Nitrogen', titleHi: 'नाइट्रोजन आदर्श से कम',
      message: `Nitrogen at ${reading.nitrogen} kg/ha — consider supplementing.`,
      messageHi: `नाइट्रोजन ${reading.nitrogen} kg/ha — पूरक देने पर विचार करें।`,
      currentValue: reading.nitrogen, idealRange: [200, 320], unit: 'kg/ha',
    });
  }

  // Phosphorus checks
  if (reading.phosphorus < 20) {
    alerts.push({
      id: `alert-${id++}`, severity: 'warning', metric: 'phosphorus',
      title: 'Low Phosphorus', titleHi: 'कम फॉस्फोरस',
      message: `Phosphorus at ${reading.phosphorus} kg/ha — apply DAP or SSP fertilizer.`,
      messageHi: `फॉस्फोरस ${reading.phosphorus} kg/ha — DAP या SSP खाद डालें।`,
      currentValue: reading.phosphorus, idealRange: [30, 55], unit: 'kg/ha',
    });
  }

  // Potassium checks
  if (reading.potassium < 120) {
    alerts.push({
      id: `alert-${id++}`, severity: 'warning', metric: 'potassium',
      title: 'Low Potassium', titleHi: 'कम पोटैशियम',
      message: `Potassium at ${reading.potassium} kg/ha — apply MOP (Muriate of Potash).`,
      messageHi: `पोटैशियम ${reading.potassium} kg/ha — MOP (म्यूरेट ऑफ पोटाश) डालें।`,
      currentValue: reading.potassium, idealRange: [140, 230], unit: 'kg/ha',
    });
  }

  return alerts;
}

// ---- Actionable Advice Generation ----
function generateAdvice(reading: SensorReading): AdviceItem[] {
  const advice: AdviceItem[] = [];
  let id = 0;

  // pH remediation
  if (reading.pH < 5.5) {
    advice.push({
      id: `adv-${id++}`, category: 'soil_amendment', priority: 'high', icon: '�ite',
      title: 'Apply Agricultural Lime',
      titleHi: 'कृषि चूना डालें',
      description: `Apply 2-4 tonnes/hectare of agricultural lime to raise pH from ${reading.pH} to 6.5. Best applied 2-3 months before planting.`,
      descriptionHi: `pH को ${reading.pH} से 6.5 तक बढ़ाने के लिए 2-4 टन/हेक्टेयर कृषि चूना डालें। बुवाई से 2-3 महीने पहले डालना सर्वोत्तम।`,
    });
  } else if (reading.pH > 7.5) {
    advice.push({
      id: `adv-${id++}`, category: 'soil_amendment', priority: 'high', icon: '⚗️',
      title: 'Apply Gypsum or Sulfur',
      titleHi: 'जिप्सम या सल्फर डालें',
      description: `Apply 1-2 tonnes/hectare of gypsum to lower pH from ${reading.pH}. Alternatively, add elemental sulfur at 200-400 kg/ha.`,
      descriptionHi: `pH को ${reading.pH} से कम करने के लिए 1-2 टन/हेक्टेयर जिप्सम डालें। वैकल्पिक रूप से, 200-400 kg/ha तात्विक सल्फर डालें।`,
    });
  }

  // Moisture advice
  if (reading.moisture < 35) {
    advice.push({
      id: `adv-${id++}`, category: 'irrigation', priority: reading.moisture < 20 ? 'high' : 'medium', icon: '💧',
      title: 'Increase Irrigation',
      titleHi: 'सिंचाई बढ़ाएं',
      description: `Current moisture is ${reading.moisture}%. Target 45-55% for most crops. Consider drip irrigation for water efficiency.`,
      descriptionHi: `वर्तमान नमी ${reading.moisture}% है। अधिकांश फसलों के लिए 45-55% लक्ष्य रखें। पानी बचत के लिए ड्रिप सिंचाई पर विचार करें।`,
    });
  } else if (reading.moisture > 70) {
    advice.push({
      id: `adv-${id++}`, category: 'irrigation', priority: 'medium', icon: '🚰',
      title: 'Improve Drainage',
      titleHi: 'जल निकासी सुधारें',
      description: `Moisture at ${reading.moisture}% is excessive. Create drainage channels or raise bed height to prevent waterlogging.`,
      descriptionHi: `नमी ${reading.moisture}% अत्यधिक है। जलभराव रोकने के लिए नालियां बनाएं या क्यारी की ऊंचाई बढ़ाएं।`,
    });
  }

  // Nitrogen advice
  if (reading.nitrogen < 200) {
    const deficit = 250 - reading.nitrogen;
    const ureaKg = Math.round(deficit * 2.17); // Urea is ~46% N
    advice.push({
      id: `adv-${id++}`, category: 'fertilizer', priority: reading.nitrogen < 150 ? 'high' : 'medium', icon: '🧪',
      title: `Apply Urea (~${ureaKg} kg/ha)`,
      titleHi: `यूरिया डालें (~${ureaKg} kg/ha)`,
      description: `Nitrogen is ${reading.nitrogen} kg/ha (target: 250 kg/ha). Apply Urea in 2-3 split doses. First dose at sowing, rest during vegetative growth.`,
      descriptionHi: `नाइट्रोजन ${reading.nitrogen} kg/ha है (लक्ष्य: 250 kg/ha)। यूरिया 2-3 बार में डालें। पहली खुराक बुवाई पर, बाकी वानस्पतिक वृद्धि के दौरान।`,
    });
  }

  // Phosphorus advice
  if (reading.phosphorus < 30) {
    advice.push({
      id: `adv-${id++}`, category: 'fertilizer', priority: 'medium', icon: '💊',
      title: 'Apply DAP Fertilizer',
      titleHi: 'DAP खाद डालें',
      description: `Phosphorus is ${reading.phosphorus} kg/ha (target: 40 kg/ha). Apply DAP at 100-150 kg/ha as basal dose before sowing.`,
      descriptionHi: `फॉस्फोरस ${reading.phosphorus} kg/ha है (लक्ष्य: 40 kg/ha)। बुवाई से पहले बेसल खुराक के रूप में 100-150 kg/ha DAP डालें।`,
    });
  }

  // Potassium advice
  if (reading.potassium < 140) {
    advice.push({
      id: `adv-${id++}`, category: 'fertilizer', priority: 'medium', icon: '🧂',
      title: 'Apply MOP (Potash)',
      titleHi: 'MOP (पोटाश) डालें',
      description: `Potassium is ${reading.potassium} kg/ha (target: 180 kg/ha). Apply MOP at 60-100 kg/ha. Best as basal dose.`,
      descriptionHi: `पोटैशियम ${reading.potassium} kg/ha है (लक्ष्य: 180 kg/ha)। MOP 60-100 kg/ha डालें। बेसल खुराक के रूप में सर्वोत्तम।`,
    });
  }

  // General advice if soil is healthy
  if (advice.length === 0) {
    advice.push({
      id: `adv-${id++}`, category: 'general', priority: 'low', icon: '✅',
      title: 'Soil is in Good Condition',
      titleHi: 'मिट्टी अच्छी स्थिति में है',
      description: 'Your soil readings are within optimal ranges. Maintain current practices and consider organic matter addition for long-term health.',
      descriptionHi: 'आपकी मिट्टी की रीडिंग आदर्श सीमा में है। वर्तमान प्रथाओं को बनाए रखें और दीर्घकालिक स्वास्थ्य के लिए जैविक पदार्थ डालने पर विचार करें।',
    });
  }

  return advice;
}

// ---- Main Analysis Function ----
export function analyzeSoilAndRecommend(reading: SensorReading): AnalysisResult {
  const healthScore = calculateHealthScore(reading);
  const healthGrade = getHealthGrade(healthScore);
  const crops = getTopCrops(reading);
  const alerts = generateAlerts(reading);
  const advice = generateAdvice(reading);

  const summaryMap: Record<string, [string, string]> = {
    Excellent: [
      'Your soil is in excellent condition with all parameters within ideal ranges.',
      'आपकी मिट्टी उत्कृष्ट स्थिति में है, सभी पैरामीटर आदर्श सीमा में हैं।',
    ],
    Good: [
      'Your soil is healthy with minor improvements possible. Check recommendations below.',
      'आपकी मिट्टी स्वस्थ है, मामूली सुधार संभव हैं। नीचे सिफारिशें देखें।',
    ],
    Fair: [
      'Your soil needs attention. Some nutrients are outside optimal ranges. Follow the advice below.',
      'आपकी मिट्टी पर ध्यान देने की ज़रूरत है। कुछ पोषक तत्व आदर्श सीमा से बाहर हैं। नीचे दी गई सलाह का पालन करें।',
    ],
    Poor: [
      'Your soil has significant issues that need immediate attention. Multiple parameters are concerning.',
      'आपकी मिट्टी में गंभीर समस्याएं हैं जिन पर तुरंत ध्यान देना ज़रूरी है।',
    ],
    Critical: [
      'URGENT: Your soil health is critical. Immediate intervention required before planting.',
      'तत्काल: आपकी मिट्टी का स्वास्थ्य गंभीर है। बुवाई से पहले तुरंत कार्रवाई ज़रूरी है।',
    ],
  };

  const [summary, summaryHi] = summaryMap[healthGrade];

  return {
    healthScore,
    healthGrade,
    crops,
    alerts,
    advice,
    summary,
    summaryHi,
  };
}
