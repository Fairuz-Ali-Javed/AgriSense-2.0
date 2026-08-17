/**
 * AgriSense — News & Schemes Service
 */

import { api } from './api.js';
import { newsData } from '../data/news.js';

export async function fetchNews() {
  try {
    return await api.get('/news');
  } catch (err) {
    console.warn('[newsService] API fallback to local data:', err.message);
    return newsData;
  }
}
