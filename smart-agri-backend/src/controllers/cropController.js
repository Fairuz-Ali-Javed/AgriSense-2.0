
const db = require('../config/database');
const { CROPS } = require('../data/cropCatalog');
const aiEngineService = require('../services/aiEngineService');

exports.getCrops = (req, res) => {
  return res.json({
    status: "SUCCESS",
    count: Object.keys(CROPS).length,
    crops: Object.values(CROPS)
  });
};

exports.getCropByKey = (req, res) => {
  const { cropKey } = req.params;
  const crop = CROPS[cropKey.toLowerCase()];
  if (!crop) {
    return res.status(404).json({ error: `Crop '${cropKey}' not found in catalog.` });
  }
  return res.json(crop);
};

exports.getFields = (req, res) => {
  const fields = db.getFields();
  return res.json({ fields });
};

exports.createField = (req, res) => {
  const { name, farmerName, location, soilType, areaAcres } = req.body;
  if (!name || !farmerName) {
    return res.status(400).json({ error: "Field name and farmerName are required." });
  }

  const newField = {
    id: `field_${Date.now()}`,
    name,
    farmerName,
    location: location || "Default Farm Region",
    soilType: soilType || "Loam",
    areaAcres: parseFloat(areaAcres || 1.0),
    createdAt: new Date().toISOString()
  };

  db.addField(newField);
  return res.status(201).json({ status: "SUCCESS", field: newField });
};

exports.startCropCycle = (req, res) => {
  const { fieldId, cropKey, sowingDate, targetYieldTonsPerAcre, notes } = req.body;

  if (!fieldId || !cropKey) {
    return res.status(400).json({ error: "fieldId and cropKey are required." });
  }

  const field = db.getFieldById(fieldId);
  if (!field) {
    return res.status(404).json({ error: `Field '${fieldId}' not found.` });
  }

  const crop = CROPS[cropKey.toLowerCase()];
  if (!crop) {
    return res.status(400).json({ error: `Crop '${cropKey}' is not supported. Supported: ${Object.keys(CROPS).join(', ')}` });
  }

  const newCycle = {
    id: `cycle_${Date.now()}`,
    fieldId,
    cropKey: cropKey.toLowerCase(),
    sowingDate: sowingDate || new Date().toISOString().split('T')[0],
    targetYieldTonsPerAcre: parseFloat(targetYieldTonsPerAcre || 10.0),
    notes: notes || `Planted ${crop.name}`,
    status: "ACTIVE",
    createdAt: new Date().toISOString()
  };

  db.addCropCycle(newCycle);

  return res.status(201).json({
    status: "SUCCESS",
    message: `Crop cycle started for field '${field.name}' with crop '${crop.name}'.`,
    cropCycle: newCycle
  });
};

exports.getActiveCycleForField = (req, res) => {
  const { fieldId } = req.params;
  const cycle = db.getActiveCycleForField(fieldId);
  if (!cycle) {
    return res.status(404).json({ message: `No active crop cycle found for field ${fieldId}` });
  }
  return res.json(cycle);
};

exports.getAdvisoryForCycle = async (req, res) => {
  try {
    const { cycleId } = req.params;
    const forceRuleEngine = req.query.use_ai === 'false';

    const cropCycle = db.getCropCycleById(cycleId);
    if (!cropCycle) {
      return res.status(404).json({ error: `Crop cycle '${cycleId}' not found.` });
    }

    const field = db.getFieldById(cropCycle.fieldId);
    if (!field) {
      return res.status(404).json({ error: `Field '${cropCycle.fieldId}' not found.` });
    }

    const latestTelemetry = db.getLatestTelemetry(cropCycle.fieldId);
    if (!latestTelemetry) {
      return res.status(400).json({
        error: `No sensor telemetry found for field '${field.name}'. Ingest telemetry via POST /api/telemetry first.`
      });
    }

    const advisory = await aiEngineService.getAdvisory({
      field,
      cropCycle,
      latestTelemetry,
      forceRuleEngine
    });

    return res.json(advisory);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getAlerts = (req, res) => {
  const alerts = db.getAlerts();
  return res.json({ alerts });
};

function generateCropReasons(cropName, N, P, K, ph, humidity, temp, rainfall) {
  const norm = cropName.toLowerCase();

  const reasonMap = {
    papaya: [
      `Warm temperature (${temp}°C) and high humidity (${humidity}%) create ideal tropical growing conditions`,
      `Nutrient profile (N: ${N}, P: ${P}, K: ${K} kg/ha) supports rapid vegetative growth and fruiting`,
      `Soil pH (${ph}) and rainfall (${rainfall} mm) are favorable for papaya yield potential`
    ],
    chickpea: [
      `Thrives in current humidity (${humidity}%) conditions with minimal irrigation dependency`,
      `Rhizobial nitrogen fixation works efficiently in pH (${ph}) soil with N: ${N} kg/ha`,
      `Phosphorus reserve (${P} kg/ha) aids rapid nodule formation and pod setting`
    ],
    wheat: [
      `Optimal soil pH (${ph}) and temperature (${temp}°C) match wheat growth cycle`,
      `Balanced nutrient availability (N: ${N}, P: ${P}, K: ${K} kg/ha)`,
      `Humidity (${humidity}%) ideal for root establishment without waterlogging`
    ],
    rice: [
      `High humidity (${humidity}%) suits paddy standing water requirements`,
      `Nutrient levels (N: ${N} kg/ha, P: ${P} kg/ha) support vigorous vegetative tillering`,
      `Optimal slightly acidic pH (${ph}) for active mineral absorption`
    ],
    maize: [
      `Strong adaptability to soil pH (${ph}) and warm temperature (${temp}°C)`,
      `Potassium level (${K} kg/ha) provides robust stalk strength and lodging resistance`,
      `Current humidity (${humidity}%) and rainfall (${rainfall} mm) match maize profile`
    ],
    mustard: [
      `Soil temperature (${temp}°C) and pH (${ph}) favor high oil content`,
      `Humidity level (${humidity}%) minimizes fungal risk during flowering`,
      `Adequate phosphorus (${P} kg/ha) promotes uniform flowering and pod setting`
    ],
    watermelon: [
      `Warm temperature (${temp}°C) and humidity (${humidity}%) provide ideal melon growing conditions`,
      `Potassium (${K} kg/ha) enhances fruit sweetness and rind strength`,
      `Soil pH (${ph}) and rainfall (${rainfall} mm) support vigorous vine growth`
    ],
    muskmelon: [
      `Temperature (${temp}°C) and pH (${ph}) favor sweet melon fruit development`,
      `Nutrient balance (N: ${N}, P: ${P}, K: ${K} kg/ha) supports vine growth and fruiting`,
      `Humidity (${humidity}%) and rainfall (${rainfall} mm) are within optimal range`
    ],
    lentil: [
      `Cool temperature (${temp}°C) and pH (${ph}) are suitable for lentil germination`,
      `Low nitrogen (${N} kg/ha) benefits legume nitrogen fixation capability`,
      `Phosphorus (${P} kg/ha) supports root nodulation and flower development`
    ],
    cotton: [
      `Warm temperature (${temp}°C) supports cotton boll development`,
      `Potassium (${K} kg/ha) strengthens fiber quality and boll retention`,
      `Soil pH (${ph}) and nutrient balance favor lint yield`
    ],
    sugarcane: [
      `High humidity (${humidity}%) and temperature (${temp}°C) drive rapid cane growth`,
      `Heavy potassium (${K} kg/ha) increases sucrose content`,
      `Nitrogen (${N} kg/ha) supports vigorous tillering and stalk elongation`
    ],
    potato: [
      `Soil pH (${ph}) and temperature (${temp}°C) favor tuber initiation`,
      `Potassium (${K} kg/ha) and phosphorus (${P} kg/ha) enhance tuber size and starch content`,
      `Current humidity (${humidity}%) supports steady tuber bulking`
    ],
    soybean: [
      `Soil pH (${ph}) supports effective rhizobial nitrogen fixation`,
      `Phosphorus (${P} kg/ha) promotes strong root development and pod filling`,
      `Temperature (${temp}°C) and humidity (${humidity}%) are within soybean growth range`
    ],
  };

  for (const [key, reasons] of Object.entries(reasonMap)) {
    if (norm.includes(key) || key.includes(norm)) {
      return reasons;
    }
  }

  return [
    `AI prediction model recommends ${cropName} with highest confidence for current soil conditions`,
    `Nutrient profile (N: ${N}, P: ${P}, K: ${K} kg/ha) matches agronomic parameters`,
    `Soil pH (${ph}), temperature (${temp}°C), and rainfall (${rainfall} mm) are favorable for yield potential`
  ];
}

function generateRankedRecommendations(sensorData, aiTopRecommendations = null, fallbackTopConfidence = null) {
  const m = sensorData?.metrics || {};
  const N = Number(m.N?.value ?? m.nitrogen?.value ?? 50);
  const P = Number(m.P?.value ?? m.phosphorus?.value ?? 30);
  const K = Number(m.K?.value ?? m.potassium?.value ?? 200);
  const ph = Number(m.ph?.value ?? 6.5);
  const humidity = Number(m.humidity?.value ?? m.moisture?.value ?? 22);
  const temp = Number(m.temperature?.value ?? m.soilTemp?.value ?? m.temp?.value ?? 25);
  const rainfall = Number(m.rainfall?.value ?? 100);
  const om = Number(m.organicMatter?.value ?? 2.0);

  let aiList = [];
  if (Array.isArray(aiTopRecommendations)) {
    aiList = aiTopRecommendations.filter(r => r && (r.crop || r.name || r.predicted_crop));
  } else if (typeof aiTopRecommendations === 'string' && aiTopRecommendations.trim()) {
    aiList = [{ crop: aiTopRecommendations, confidence_pct: fallbackTopConfidence ?? 92 }];
  }

  const candidates = [
    {
      key: 'wheat',
      crop: 'Wheat',
      icon: 'wheat',
      score: (
        (ph >= 6.0 && ph <= 7.5 ? 25 : 10) +
        (humidity >= 20 && humidity <= 30 ? 25 : (humidity < 18 || humidity > 35 ? 8 : 16)) +
        (N >= 45 && N <= 130 ? 25 : 12) +
        (temp >= 15 && temp <= 26 ? 25 : 12)
      ),
      reasons: generateCropReasons('Wheat', N, P, K, ph, humidity, temp, rainfall)
    },
    {
      key: 'rice',
      crop: 'Rice (Paddy)',
      icon: 'wheat',
      score: (
        (ph >= 5.5 && ph <= 6.8 ? 25 : 10) +
        (humidity >= 28 ? 30 : (humidity < 20 ? 5 : 15)) +
        (N >= 70 ? 25 : 12) +
        (temp >= 22 && temp <= 33 ? 20 : 10)
      ),
      reasons: generateCropReasons('Rice', N, P, K, ph, humidity, temp, rainfall)
    },
    {
      key: 'tomato',
      crop: 'Tomato / Vegetable',
      icon: 'sprout',
      score: (
        (ph >= 6.0 && ph <= 7.0 ? 25 : 10) +
        (humidity >= 18 && humidity <= 26 ? 25 : 12) +
        (N >= 85 && P >= 45 ? 30 : 15) +
        (K >= 220 ? 20 : 10)
      ),
      reasons: [
        `High potassium (${K} kg/ha) and phosphorus (${P} kg/ha) enhance fruit firmness & yield`,
        `Rich organic matter (${om}%) and favorable soil aeration support root respiration`,
        `Well-regulated humidity (${humidity}%) prevents blossom end rot`
      ]
    },
    {
      key: 'maize',
      crop: 'Maize',
      icon: 'wheat',
      score: (
        (ph >= 5.8 && ph <= 7.2 ? 25 : 12) +
        (humidity >= 16 && humidity <= 28 ? 25 : 10) +
        (temp >= 24 && temp <= 34 ? 25 : 12) +
        (K >= 140 ? 25 : 12)
      ),
      reasons: generateCropReasons('Maize', N, P, K, ph, humidity, temp, rainfall)
    },
    {
      key: 'mustard',
      crop: 'Mustard',
      icon: 'wheat',
      score: (
        (ph >= 6.0 && ph <= 7.5 ? 25 : 12) +
        (humidity >= 15 && humidity <= 24 ? 25 : 8) +
        (temp >= 16 && temp <= 26 ? 25 : 10) +
        (N >= 40 && N <= 90 ? 25 : 12)
      ),
      reasons: generateCropReasons('Mustard', N, P, K, ph, humidity, temp, rainfall)
    },
    {
      key: 'gram',
      crop: 'Gram (Chickpea)',
      icon: 'wheat',
      score: (
        (ph >= 6.0 && ph <= 8.0 ? 25 : 12) +
        (humidity <= 22 ? 30 : (humidity > 30 ? 5 : 15)) +
        (N <= 60 ? 25 : 12) +
        (P >= 20 ? 20 : 10)
      ),
      reasons: generateCropReasons('Chickpea', N, P, K, ph, humidity, temp, rainfall)
    }
  ];

  if (aiList.length > 0) {
    const aiCandidates = [];
    aiList.forEach((aiItem, idx) => {
      const cropName = aiItem.crop || aiItem.name || aiItem.predicted_crop;
      if (!cropName) return;
      const normAi = cropName.toLowerCase().trim();
      const probability = Math.round(
        aiItem.confidence_pct ??
        aiItem.confidence ??
        aiItem.probability ??
        aiItem.confidence_score_pct ??
        (idx === 0 ? (fallbackTopConfidence ?? 92) : 0)
      );

      let foundCandidate = candidates.find(c => normAi.includes(c.key) || c.crop.toLowerCase().includes(normAi) || normAi.includes(c.crop.toLowerCase()));
      const displayName = cropName.charAt(0).toUpperCase() + cropName.slice(1);

      aiCandidates.push({
        key: normAi,
        crop: displayName,
        icon: foundCandidate?.icon || (displayName.toLowerCase().includes('tomato') || displayName.toLowerCase().includes('papaya') || displayName.toLowerCase().includes('watermelon') || displayName.toLowerCase().includes('muskmelon') ? 'sprout' : 'wheat'),
        score: 1000 - idx,
        aiProbability: probability,
        isAiTop: (idx === 0),
        reasons: foundCandidate?.reasons || generateCropReasons(displayName, N, P, K, ph, humidity, temp, rainfall)
      });
    });

    candidates.length = 0;
    candidates.push(...aiCandidates);
  }

  candidates.sort((a, b) => b.score - a.score);

  return candidates.slice(0, 5).map((item, idx) => {
    let probability;
    if (item.aiProbability !== undefined) {
      probability = item.aiProbability;
    } else {
      probability = Math.min(96 - (idx * 10), Math.max(45, Math.round(item.score)));
    }

    const suitability =
      probability >= 85 ? 'Highly Suitable' :
      probability >= 75 ? 'Very Suitable' :
      probability >= 60 ? 'Moderately Suitable' : 'Less Suitable';

    const suitClass =
      probability >= 85 ? 'high' :
      probability >= 75 ? 'very' :
      probability >= 60 ? 'moderate' : 'less';

    return {
      rank: idx + 1,
      crop: item.crop,
      icon: item.icon,
      probability,
      suitability,
      suitClass,
      reasons: item.reasons
    };
  });
}

exports.getCropRecommendations = async (req, res) => {
  try {
    const sensorId = req.query?.sensorId || req.body?.sensorId || 'SN-AX12B7';
    const sensorData = db.getSoilData(sensorId);

    if (!sensorData || !sensorData.metrics) {
      return res.json(db.getCropRecommendations());
    }

    const metrics = sensorData.metrics;

    const aiInput = {
      N:           Number(metrics.N?.value ?? metrics.nitrogen?.value ?? 50),
      P:           Number(metrics.P?.value ?? metrics.phosphorus?.value ?? 30),
      K:           Number(metrics.K?.value ?? metrics.potassium?.value ?? 150),
      temperature: Number(metrics.temperature?.value ?? metrics.soilTemp?.value ?? metrics.temp?.value ?? 25),
      humidity:    Number(metrics.humidity?.value ?? metrics.moisture?.value ?? 62),
      ph:          Number(metrics.ph?.value ?? 6.5),
      rainfall:    Number(metrics.rainfall?.value ?? 100),
    };

    let topCropName = null;
    let topConfidence = null;
    let aiTopRecommendations = null;

    try {
      const prediction = await aiEngineService.predict(aiInput);
      const inner = prediction?.prediction || prediction;
      topCropName =
        inner?.predicted_crop ||
        inner?.recommended_crop ||
        inner?.crop ||
        inner?.topCrop?.crop ||
        null;
      topConfidence =
        inner?.confidence_score_pct ??
        inner?.confidence ??
        inner?.probability ??
        null;
      aiTopRecommendations = inner?.top_recommendations || inner?.all_predictions || inner?.ranked_crops || null;
    } catch (aiErr) {
      console.warn('[getCropRecommendations] AI predict error, using agronomy engine:', aiErr.message);
    }

    const rankedRecs = generateRankedRecommendations(sensorData, aiTopRecommendations || topCropName, topConfidence);
    return res.json(rankedRecs);
  } catch (err) {
    console.error('[getCropRecommendations] Error:', err.message);
    return res.json(db.getCropRecommendations());
  }
};

exports.recommendCrop = async (req, res) => {
  try {
    const sensorId = req.body?.sensorId || req.query?.sensorId || 'SN-AX12B7';

    console.log('[recommendCrop] AI prediction requested for sensor:', sensorId);

    const sensorData = db.getSoilData(sensorId);

    if (!sensorData || !sensorData.metrics) {
      return res.status(404).json({
        message: `Sensor data not found for ${sensorId}`,
      });
    }

    const metrics = sensorData.metrics;

    const aiInput = {
      N:           Number(metrics.N?.value ?? metrics.nitrogen?.value ?? 50),
      P:           Number(metrics.P?.value ?? metrics.phosphorus?.value ?? 30),
      K:           Number(metrics.K?.value ?? metrics.potassium?.value ?? 150),
      temperature: Number(metrics.temperature?.value ?? metrics.soilTemp?.value ?? metrics.temp?.value ?? 25),
      humidity:    Number(metrics.humidity?.value ?? metrics.moisture?.value ?? 62),
      ph:          Number(metrics.ph?.value ?? 6.5),
      rainfall:    Number(metrics.rainfall?.value ?? 100),
    };

    console.log('[recommendCrop] Sending to AI engine:', aiInput);

    let prediction = null;
    let aiTopRecommendations = null;
    try {
      prediction = await aiEngineService.predict(aiInput);
      console.log('[recommendCrop] AI prediction received:', JSON.stringify(prediction, null, 2));

      const inner = prediction?.prediction || prediction;
      aiTopRecommendations = inner?.top_recommendations || inner?.all_predictions || inner?.ranked_crops || null;
      if (inner?.all_predictions || inner?.top_predictions || inner?.ranked_crops) {
        const allCrops = inner.all_predictions || inner.top_predictions || inner.ranked_crops;
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║           🌾 ALL AI PREDICTED CROPS                         ║');
        console.log('╠══════════════════════════════════════════════════════════════╣');
        if (Array.isArray(allCrops)) {
          allCrops.forEach((c, i) => {
            const name = c.crop || c.name || c.predicted_crop || 'Unknown';
            const conf = c.confidence || c.probability || c.confidence_score_pct || 'N/A';
            console.log(`║  #${i + 1}  ${String(name).padEnd(20)} Confidence: ${String(conf).padEnd(8)} ║`);
          });
        } else {
          console.log('║  AI returned non-array predictions:', typeof allCrops, '       ║');
        }
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
      }
    } catch (aiErr) {
      console.warn('[recommendCrop] AI engine failed, using agronomic fallback:', aiErr.message);
    }

    if (prediction) {

      const inner = prediction.prediction || prediction;

      let crop =
        inner.predicted_crop ||
        inner.recommended_crop ||
        inner.crop ||
        inner.topCrop?.crop ||
        null;

      let confidence =
        inner.confidence_score_pct ??
        inner.confidence ??
        inner.probability ??
        inner.prediction_confidence ??
        null;

      if (!crop && Array.isArray(inner.ai_recommendations)) {
        for (const rec of inner.ai_recommendations) {
          const text = String(rec).trim();
          if (!crop && text.toLowerCase().startsWith('recommended crop:')) {
            crop = text.replace(/^recommended crop:\s*/i, '').trim();
          }
          if (confidence === null && text.toLowerCase().startsWith('prediction confidence:')) {
            const match = text.match(/[\d.]+/);
            if (match) confidence = Number(match[0]);
          }
        }
      }

      if (typeof confidence === 'number' && confidence >= 0 && confidence <= 1) {
        confidence = confidence * 100;
      }

      confidence = Math.max(0, Math.min(100, Number(confidence ?? 0)));

      const cropNameDisplay = crop ? (crop.charAt(0).toUpperCase() + crop.slice(1)) : 'Wheat';

      const allRanked = generateRankedRecommendations(sensorData, aiTopRecommendations || cropNameDisplay, confidence);

      console.log('\n╔══════════════════════════════════════════════════════════════╗');
      console.log('║        🌾 ALL PREDICTED CROPS (AI + Agronomic Ranking)      ║');
      console.log('╠══════════════════════════════════════════════════════════════╣');
      allRanked.forEach((rec) => {
        const suitIcon = rec.suitability === 'Highly Suitable' ? '🟢' :
                         rec.suitability === 'Very Suitable'   ? '🔵' :
                         rec.suitability === 'Moderately Suitable' ? '🟡' : '🟠';
        console.log(`║  #${rec.rank}  ${String(rec.crop).padEnd(20)} ${String(rec.probability + '%').padEnd(6)} ${suitIcon} ${rec.suitability.padEnd(20)} ║`);
        rec.reasons.forEach(r => {
          console.log(`║       → ${r.substring(0, 55).padEnd(55)} ║`);
        });
      });
      console.log('╚══════════════════════════════════════════════════════════════╝\n');

      return res.json({
        topCrop: {
          crop:         cropNameDisplay,
          suitability:  inner.suitability || 'Highly Suitable',
          confidence:   confidence || 92,
          icon:         cropNameDisplay.toLowerCase().includes('tomato') ? 'sprout' : 'wheat',
        },
        allPredictions: allRanked,
        ai_recommendations: Array.isArray(inner.ai_recommendations)
          ? inner.ai_recommendations
          : [
              `Recommended crop: ${cropNameDisplay}`,
              `Prediction confidence: ${confidence || 92}%`,
              'Monitor soil moisture regularly.',
            ],
        prediction,
      });
    }

    const dynamicRecs = generateRankedRecommendations(sensorData);

    console.log('\n╔══════════════════════════════════════════════════════════════╗');
    console.log('║        🌾 ALL PREDICTED CROPS (Agronomic Ranking)           ║');
    console.log('╠══════════════════════════════════════════════════════════════╣');
    dynamicRecs.forEach((rec) => {
      const suitIcon = rec.suitability === 'Highly Suitable' ? '🟢' :
                       rec.suitability === 'Very Suitable'   ? '🔵' :
                       rec.suitability === 'Moderately Suitable' ? '🟡' : '🟠';
      console.log(`║  #${rec.rank}  ${String(rec.crop).padEnd(20)} ${String(rec.probability + '%').padEnd(6)} ${suitIcon} ${rec.suitability.padEnd(20)} ║`);
      rec.reasons.forEach(r => {
        console.log(`║       → ${r.substring(0, 55).padEnd(55)} ║`);
      });
    });
    console.log('╚══════════════════════════════════════════════════════════════╝\n');

    const top = dynamicRecs[0] || { crop: 'Wheat', probability: 90, suitability: 'Highly Suitable', icon: 'wheat' };
    return res.json({
      topCrop: {
        crop:        top.crop,
        suitability: top.suitability,
        confidence:  top.probability ?? 90,
        icon:        top.icon || 'wheat',
      },
      allPredictions: dynamicRecs,
      ai_recommendations: [
        `Recommended crop: ${top.crop}`,
        `Prediction confidence: ${top.probability ?? 90}%`,
        'AI engine unavailable — evaluated using precision agronomic rules.',
      ],
      prediction: null,
    });

  } catch (error) {
    console.error('[recommendCrop] Error:', error.message);
    return res.status(500).json({
      message: 'Failed to generate crop prediction',
      error: error.message,
    });
  }
};

exports.getCropRequirements = (req, res) => {
  const reqs = db.getCropRequirements();
  return res.json(reqs);
};

exports.compareCrop = (req, res) => {
  const cropKey = (req.body && req.body.crop) ? req.body.crop.toLowerCase() : 'rice';
  const reqs = db.getCropRequirements();
  const soil = db.getSoilData();
  const profile = reqs[cropKey] || reqs['rice'];

  return res.json({
    crop: profile,
    currentSoil: soil.metrics,
    calculatedAt: new Date().toISOString(),
  });
};

