
import { api } from './api.js';

export async function fetchAgentHealth() {
  try {
    return await api.get('/agent/health');
  } catch (err) {
    console.warn('[agentService] Agent health check failed:', err.message);
    return { status: 'OFFLINE' };
  }
}

export async function fetchAgentAdvisory({ location = 'Kanpur', crop = 'Wheat' } = {}) {
  try {
    return await api.post('/agent/advisory', {
      farmerLocation: location,
      recommendedCrop: crop,
    });
  } catch (err) {
    console.warn('[agentService] Advisory request failed:', err.message);
    return {
      status: 'error',
      final_report: `Unable to connect to multi-agent advisory service: ${err.message}`,
    };
  }
}

export async function sendAgentChat({ message, location = 'Kanpur', crop = 'Wheat', threadId }) {
  try {
    return await api.post('/agent/chat', {
      message,
      farmerLocation: location,
      recommendedCrop: crop,
      threadId: threadId || 'default-session',
    });

  } catch (err) {
    console.warn('[agentService] Agent chat request failed:', err.message);
    return {
      status: 'error',
      reply: `Sorry, I could not process your query right now (${err.message}). Please verify that the backend server is running.`,
    };
  }
}
