
const agentService = require('../services/agentService');

exports.getHealth = async (req, res, next) => {
  try {
    const health = await agentService.getHealth();
    res.json(health);
  } catch (err) {
    next(err);
  }
};

exports.getAdvisory = async (req, res, next) => {
  try {
    const { farmerLocation, recommendedCrop, location, crop } = req.body || {};
    const loc = farmerLocation || location || 'Kanpur';
    const crp = recommendedCrop || crop || 'Wheat';

    const advisory = await agentService.getAdvisory(loc, crp);
    res.json(advisory);
  } catch (err) {
    next(err);
  }
};

exports.chatWithAgent = async (req, res, next) => {
  try {
    const { message, farmerLocation, recommendedCrop, location, crop, threadId, thread_id } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Parameter "message" is required and cannot be empty.',
      });
    }

    const loc = farmerLocation || location || 'Kanpur';
    const crp = recommendedCrop || crop || 'Wheat';
    const tid = threadId || thread_id || 'default-session';

    const response = await agentService.chatWithAgent(message.trim(), loc, crp, tid);
    res.json(response);
  } catch (err) {
    next(err);
  }
};

