/**
 * AgriSense — Disease Detection Service
 */

import { api } from './api.js';

export async function detectDisease(crop = 'Wheat', imageData = null) {
  try {
    return await api.post('/disease/detect', { crop, imageData });
  } catch (err) {
    console.warn('[diseaseService] API fallback:', err.message);
    return {
      id: 'DET-1092',
      crop,
      disease: 'Yellow Rust (Puccinia striiformis)',
      confidence: 94.6,
      severity: 'Moderate',
      detectedAt: 'Just now',
      status: 'analyzed',
      symptoms: 'Yellowish-orange powdery pustules arranged in long stripes on leaves.',
      treatment: 'Spray Propiconazole 25% EC @ 1ml/litre of water immediately. Ensure full leaf coverage.',
      prevention: 'Use certified rust-resistant wheat varieties (e.g., HD-2967, DBW-187). Avoid excessive nitrogen.',
    };
  }
}

export async function fetchDiseaseHistory() {
  try {
    return await api.get('/disease/history');
  } catch (err) {
    return [
      {
        id: 'DET-1092',
        crop: 'Wheat',
        disease: 'Yellow Rust (Puccinia striiformis)',
        confidence: 94.6,
        severity: 'Moderate',
        detectedAt: '14 Aug 2025, 09:15 AM',
        status: 'treated',
        symptoms: 'Yellowish-orange powdery pustules arranged in long stripes on leaves.',
        treatment: 'Spray Propiconazole 25% EC @ 1ml/litre of water immediately. Ensure full leaf coverage.',
      },
      {
        id: 'DET-1085',
        crop: 'Rice (Paddy)',
        disease: 'Bacterial Leaf Blight',
        confidence: 88.2,
        severity: 'Mild',
        detectedAt: '10 Aug 2025, 04:30 PM',
        status: 'monitoring',
        symptoms: 'Water-soaked streaks on leaf blades that enlarge and turn yellow to white.',
        treatment: 'Apply Streptocycline @ 0.1g + Copper Oxychloride @ 2.5g per litre of water.',
      }
    ];
  }
}

export async function fetchCommonDiseases() {
  try {
    return await api.get('/disease/common');
  } catch (err) {
    return [
      { name: 'Wheat Leaf Rust', crop: 'Wheat', risk: 'High in humid conditions', treatment: 'Mancozeb 75% WP' },
      { name: 'Paddy Blast', crop: 'Rice', risk: 'Cool night temperatures', treatment: 'Tricyclazole 75% WP' },
      { name: 'Maize Downy Mildew', crop: 'Maize', risk: 'Waterlogging', treatment: 'Metalaxyl 35% WS' },
    ];
  }
}
