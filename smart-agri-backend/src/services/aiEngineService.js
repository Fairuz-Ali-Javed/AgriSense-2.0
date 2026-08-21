
const axios = require('axios');
const advisoryEngine = require('./advisoryEngine');

class AIEngineService {
  constructor() {
    this.aiEngineUrl =
      process.env.AI_ENGINE_URL || 'http://127.0.0.1:8000';

    this.timeoutMs = parseInt(
      process.env.AI_ENGINE_TIMEOUT_MS || '4000',
      10
    );

    this.mockUrl = `http://127.0.0.1:${process.env.PORT || 5000}/api/mock-ai-engine/predict`;
  }

  async predict(input) {
    const payload = {
      N:           input.N           ?? input.nitrogen     ?? 0,
      P:           input.P           ?? input.phosphorus   ?? 0,
      K:           input.K           ?? input.potassium    ?? 0,
      temperature: input.temperature ?? input.soilTemperature ?? 0,
      humidity:    input.humidity    ?? input.moisture     ?? 0,
      ph:          input.ph          ?? 0,
      rainfall:    input.rainfall    ?? 0,
    };

    try {
      console.log('[AI Gateway] predict() → external engine:', this.aiEngineUrl);
      const response = await axios.post(
        `${this.aiEngineUrl}/predict`,
        payload,
        { timeout: this.timeoutMs, headers: { 'Content-Type': 'application/json' } }
      );
      console.log('[AI Gateway] External AI response:', response.data);
      return response.data;
    } catch (extErr) {
      console.warn(
        `[AI Gateway] External AI engine unreachable (${extErr.message}). Trying local mock...`
      );
    }

    try {

      const mockPayload = {
        crop_key: _guessCropKey(payload),
        days_elapsed: 30,
        area_acres: 1.0,
        telemetry: {
          moisture_pct:       payload.humidity,
          nitrogen_ppm:       payload.N,
          ambient_humidity_pct: payload.humidity,
          soil_temp_celsius:  payload.temperature,
        },
      };

      console.log('[AI Gateway] Falling back to local mock:', this.mockUrl);
      const mockRes = await axios.post(this.mockUrl, mockPayload, {
        timeout: 3000,
        headers: { 'Content-Type': 'application/json' },
      });

      const mockData = mockRes.data?.prediction || mockRes.data || {};

      return {
        recommended_crop:     _guessCropKey(payload),
        confidence:           mockData.confidence_score_pct ?? 85,
        suitability:          'AI Predicted',
        predicted_yield_tons_per_acre: mockData.predicted_yield_tons_per_acre ?? null,
        ai_recommendations: [
          `Recommended crop: ${_guessCropKey(payload)}`,
          `Prediction confidence: ${mockData.confidence_score_pct ?? 85}%`,
          ...(mockData.ai_recommendations || []),
        ],
        _source: 'local_mock',
      };
    } catch (mockErr) {
      console.error('[AI Gateway] Local mock also failed:', mockErr.message);
      throw new Error(
        `AI prediction unavailable: external engine (${this.aiEngineUrl}) and local mock both failed.`
      );
    }
  }

  async getAdvisory({ field, cropCycle, latestTelemetry, forceRuleEngine = false }) {
    const ruleBasedAdvisory = advisoryEngine.generateAdvisory({
      field,
      cropCycle,
      latestTelemetry,
    });

    if (forceRuleEngine) {
      return {
        mode: 'STANDARD_AGRONOMY_RULES',
        aiEngineConnected: false,
        ...ruleBasedAdvisory,
      };
    }

    const aiPayload = {
      N:           latestTelemetry.nitrogen      ?? 0,
      P:           latestTelemetry.phosphorus    ?? 0,
      K:           latestTelemetry.potassium     ?? 0,
      temperature: latestTelemetry.soilTemperature ?? 0,
      humidity:    latestTelemetry.ambientHumidity  ?? 0,
      ph:          latestTelemetry.ph             ?? 6.5,
      rainfall:    latestTelemetry.rainfall       ?? 0,
    };

    try {
      console.log('[AI Gateway] getAdvisory() → external engine:', this.aiEngineUrl);
      const response = await axios.post(
        `${this.aiEngineUrl}/predict`,
        aiPayload,
        { timeout: this.timeoutMs, headers: { 'Content-Type': 'application/json' } }
      );

      return {
        timestamp: new Date().toISOString(),
        mode: 'HYBRID_AI_ENGINE_ACTIVE',
        aiEngineConnected: true,
        field:            ruleBasedAdvisory.field,
        cropContext:      ruleBasedAdvisory.cropContext,
        telemetrySnapshot: ruleBasedAdvisory.telemetrySnapshot,
        aiPrediction:     response.data,
        advisories:       { ...ruleBasedAdvisory.advisories },
      };
    } catch (error) {
      console.warn('[AI Gateway] AI engine unavailable. Falling back to rule engine.', error.message);

      return {
        timestamp: new Date().toISOString(),
        mode: 'FALLBACK_AGRONOMY_RULES',
        aiEngineConnected: false,
        aiEngineErrorNotice: error.message,
        ...ruleBasedAdvisory,
      };
    }
  }
}

function _guessCropKey(p) {
  const moisture = Number(p.humidity ?? p.moisture ?? 25);
  const ph = Number(p.ph ?? 6.5);
  const n = Number(p.N ?? p.nitrogen ?? 50);
  const pVal = Number(p.P ?? p.phosphorus ?? 30);
  const temp = Number(p.temperature ?? p.soilTemperature ?? 25);

  if (moisture >= 30 && ph <= 6.6) return 'rice';
  if (n >= 100 && pVal >= 50) return 'tomato';
  if (temp >= 28 || (ph < 6.0 && moisture <= 20)) return 'maize';
  if (ph >= 6.4 && ph <= 7.5 && n >= 45 && moisture >= 20 && moisture <= 30) return 'wheat';
  if (temp <= 25 && ph >= 6.0 && ph <= 7.5) return 'mustard';
  if (moisture < 20) return 'gram';
  return 'wheat';
}

module.exports = new AIEngineService();