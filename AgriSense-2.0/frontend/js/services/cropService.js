
import { api } from './api.js';
import { cropRecommendations } from '../data/cropRecommendations.js';
import { cropRequirements } from '../data/cropRequirements.js';
import { marketData } from '../data/market.js';

export async function fetchCropRecommendation(sensorId = 'SN-AX12B7') {
  console.log(
    '[cropService] Requesting AI prediction for sensor:',
    sensorId
  );

  const res = await api.post('/crop/recommend', {
    sensorId,
  });

  console.log(
    '[cropService] Full AI backend response:',
    res
  );

  const prediction = res.topCrop || res;

  let crop =
    prediction.crop ||
    prediction.predicted_crop ||
    prediction.recommended_crop ||
    prediction.crop_name ||
    null;

  let confidence =
    prediction.confidence ??
    prediction.probability ??
    prediction.prediction_confidence ??
    null;

  if (Array.isArray(prediction.ai_recommendations)) {
    for (const recommendation of prediction.ai_recommendations) {
      const text = String(recommendation).trim();

      if (
        !crop &&
        text.toLowerCase().startsWith('recommended crop:')
      ) {
        crop = text
          .replace(/^recommended crop:\s*/i, '')
          .trim();
      }

      if (
        confidence === null &&
        text.toLowerCase().startsWith(
          'prediction confidence:'
        )
      ) {
        const match = text.match(/[\d.]+/);

        if (match) {
          confidence = Number(match[0]);
        }
      }
    }
  }

  if (
    typeof confidence === 'number' &&
    confidence >= 0 &&
    confidence <= 1
  ) {
    confidence = confidence * 100;
  }

  confidence = Number(confidence ?? 0);

  confidence = Math.max(
    0,
    Math.min(100, confidence)
  );

  const result = {
    crop: crop || 'Unknown',
    suitability:
      prediction.suitability ||
      prediction.status ||
      'AI Recommended',
    confidence,
    icon:
      prediction.icon ||
      getCropIcon(crop),
  };

  console.log(
    '[cropService] Normalized frontend result:',
    result
  );

  return result;
}

function getCropIcon(crop) {
  const normalizedCrop = String(crop || '')
    .trim()
    .toLowerCase();

  const cropIcons = {
    wheat: 'wheat',
    rice: 'wheat',
    maize: 'wheat',
    corn: 'wheat',
    barley: 'wheat',
    muskmelon: 'leaf',
    watermelon: 'leaf',
    tomato: 'leaf',
    potato: 'sprout',
    onion: 'sprout',
    cotton: 'leaf',
    sugarcane: 'leaf',
  };

  return cropIcons[normalizedCrop] || 'sprout';
}

export async function fetchRankedCropRecommendations(sensorId = 'SN-AX12B7') {
  try {
    const res = await api.get('/crop/recommendations', { sensorId });

    console.log(
      '[cropService] Ranked recommendations:',
      res
    );

    return res;
  } catch (err) {
    console.warn(
      '[cropService] Ranked recommendations API failed. Using local data:',
      err.message
    );

    return cropRecommendations;
  }
}

export async function fetchCropRequirements() {
  try {
    const res = await api.get('/crop/requirements');

    console.log(
      '[cropService] Crop requirements:',
      res
    );

    return res;
  } catch (err) {
    console.warn(
      '[cropService] Crop requirements API failed. Using local data:',
      err.message
    );

    return cropRequirements;
  }
}

export async function fetchCropPrices() {
  try {
    const res = await api.get('/market/prices');

    console.log(
      '[cropService] Market prices:',
      res
    );

    return res;
  } catch (err) {
    console.warn(
      '[cropService] Market prices API failed. Using local data:',
      err.message
    );

    return marketData;
  }
}