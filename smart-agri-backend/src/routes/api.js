const express = require('express');
const router = express.Router();

const cropController = require('../controllers/cropController');
const telemetryController = require('../controllers/telemetryController');
const mockAiController = require('../controllers/mockAiEngineController');
const sensorController = require('../controllers/sensorController');
const weatherController = require('../controllers/weatherController');
const marketController = require('../controllers/marketController');
const newsController = require('../controllers/newsController');
const activityController = require('../controllers/activityController');
const diseaseController = require('../controllers/diseaseController');
const userController = require('../controllers/userController');
const feedbackController = require('../controllers/feedbackController');
const agentController = require('../controllers/agentController');

router.get('/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'Precision Agriculture Smart Advisory Engine',
    timestamp: new Date().toISOString(),
    aiEngineUrl:
      process.env.AI_ENGINE_URL ||
      'http://127.0.0.1:8000',
  });
});

router.get('/agent/health', agentController.getHealth);
router.post('/agent/advisory', agentController.getAdvisory);
router.post('/agent/chat', agentController.chatWithAgent);

router.get('/sensor/:id', sensorController.getSensorData);
router.get('/sensor', sensorController.getSensorData);
router.get('/sensors', sensorController.getSensors);
router.post('/sensors', sensorController.addSensor);

router.get('/weather', weatherController.getWeather);

router.get('/market/prices', marketController.getMarketPrices);

router.get('/news', newsController.getNews);

router.get('/activity', activityController.getActivity);

router.get('/crops', cropController.getCrops);
router.get('/crops/:cropKey', cropController.getCropByKey);

router.get('/crop/recommendations', cropController.getCropRecommendations);
router.post('/crop/recommendations', cropController.getCropRecommendations);
router.post('/crop/recommend', cropController.recommendCrop);
router.get('/crop/requirements', cropController.getCropRequirements);
router.post('/crop/compare', cropController.compareCrop);

router.get('/fields', cropController.getFields);
router.post('/fields', cropController.createField);

router.post('/crop-cycles', cropController.startCropCycle);
router.get(
  '/crop-cycles/active/:fieldId',
  cropController.getActiveCycleForField
);
router.get(
  '/crop-cycles/:cycleId/advisory',
  cropController.getAdvisoryForCycle
);

router.post('/telemetry', telemetryController.ingestTelemetry);
router.get(
  '/telemetry/history/:fieldId',
  telemetryController.getTelemetryHistory
);
router.post('/telemetry/simulate', telemetryController.simulateReading);

router.get('/disease/history', diseaseController.getDiseaseHistory);
router.get('/disease/common', diseaseController.getCommonDiseases);
router.post('/disease/detect', diseaseController.detectDisease);

router.get('/user/profile', userController.getProfile);
router.put('/user/profile', userController.updateProfile);

router.post('/feedback', feedbackController.submitFeedback);
router.get('/feedback', feedbackController.getFeedbacks);

router.get('/alerts', cropController.getAlerts);

router.post(
  '/mock-ai-engine/predict',
  mockAiController.predictYieldAndAdvisory
);

module.exports = router;