/**
 * AgriSense — Crop Service
 *
 * Handles AI-powered crop recommendations, requirements comparison, and market prices.
 */

import { api } from './api.js';
import { cropRecommendations } from '../data/cropRecommendations.js';
import { cropRequirements } from '../data/cropRequirements.js';
import { marketData } from '../data/market.js';

export async function fetchCropRecommendation(sensorId = 'SN-AX12B7') {
  try {
    const res = await api.post('/crop/recommend', { sensorId });
    const top = res.topCrop || {};
    return {
      crop: top.crop || 'Wheat',
      suitability: top.suitability || 'Highly Suitable',
      confidence: top.confidence ?? top.probability ?? 92,
      icon: top.icon || 'wheat',
    };
  } catch (err) {
    console.warn('[cropService] API fallback to local data:', err.message);
    return {
      crop: 'Wheat',
      suitability: 'Highly Suitable',
      confidence: 92,
      icon: 'wheat',
    };
  }
}

export async function fetchRankedCropRecommendations() {
  try {
    return await api.get('/crop/recommendations');
  } catch (err) {
    console.warn('[cropService] API fallback to local data:', err.message);
    return cropRecommendations;
  }
}

export async function fetchCropRequirements() {
  try {
    return await api.get('/crop/requirements');
  } catch (err) {
    console.warn('[cropService] API fallback to local data:', err.message);
    return cropRequirements;
  }
}

export async function fetchCropPrices() {
  try {
    return await api.get('/market/prices');
  } catch (err) {
    console.warn('[cropService] API fallback to local data:', err.message);
    return marketData;
  }
}
