/**
 * AgriSense — Activity Service
 */

import { api } from './api.js';
import { activityData } from '../data/activity.js';

export async function fetchActivity() {
  try {
    return await api.get('/activity');
  } catch (err) {
    console.warn('[activityService] API fallback to local data:', err.message);
    return activityData;
  }
}
