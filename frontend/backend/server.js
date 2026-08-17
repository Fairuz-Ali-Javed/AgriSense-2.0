/**
 * AgriSense — Standalone Dummy Backend Server
 *
 * Provides REST API endpoints with CORS support for the AgriSense frontend.
 * Pure Node.js with zero external dependencies.
 *
 * To run:
 *   node backend/server.js
 *   (or `npm start` inside backend/)
 *
 * Port: 5000 (configurable via PORT env var)
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const url = require('node:url');

const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, 'data');

/**
 * Helper to safely read and parse a JSON file from backend/data/
 */
function readJson(filename) {
  try {
    const filepath = path.join(DATA_DIR, filename);
    const content = fs.readFileSync(filepath, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`[backend] Error reading ${filename}:`, err.message);
    return null;
  }
}

/**
 * Helper to write a JSON file to backend/data/
 */
function writeJson(filename, data) {
  try {
    const filepath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`[backend] Error writing ${filename}:`, err.message);
    return false;
  }
}

/**
 * Send a JSON response with CORS headers
 */
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

/**
 * Parse JSON request body
 */
function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  console.log(`[backend] ${method} ${pathname}`);

  // ── Health Check ──────────────────────────────────────────
  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'AgriSense Dummy API',
      timestamp: new Date().toISOString(),
    });
  }

  // ── Soil & Sensor Data ────────────────────────────────────
  if (pathname.startsWith('/api/sensor/') && method === 'GET') {
    const sensorId = pathname.replace('/api/sensor/', '');
    const soil = readJson('soil.json') || {};
    return sendJson(res, 200, { ...soil, sensorId });
  }

  if (pathname === '/api/sensor' && method === 'GET') {
    const sensorId = parsedUrl.query.id || 'SN-AX12B7';
    const soil = readJson('soil.json') || {};
    return sendJson(res, 200, { ...soil, sensorId });
  }

  if (pathname === '/api/sensors' && method === 'GET') {
    const sensors = readJson('sensors.json') || [];
    return sendJson(res, 200, sensors);
  }

  // ── Weather ───────────────────────────────────────────────
  if (pathname === '/api/weather' && method === 'GET') {
    const weather = readJson('weather.json') || {};
    return sendJson(res, 200, weather);
  }

  // ── Market Prices ─────────────────────────────────────────
  if (pathname === '/api/market/prices' && method === 'GET') {
    const market = readJson('market.json') || [];
    return sendJson(res, 200, market);
  }

  // ── News & Schemes ────────────────────────────────────────
  if (pathname === '/api/news' && method === 'GET') {
    const news = readJson('news.json') || [];
    return sendJson(res, 200, news);
  }

  // ── Recent Activity ───────────────────────────────────────
  if (pathname === '/api/activity' && method === 'GET') {
    const activity = readJson('activity.json') || [];
    return sendJson(res, 200, activity);
  }

  // ── Crop Recommendations ──────────────────────────────────
  if (pathname === '/api/crop/recommendations' && method === 'GET') {
    const recs = readJson('cropRecommendations.json') || [];
    return sendJson(res, 200, recs);
  }

  if (pathname === '/api/crop/recommend' && (method === 'POST' || method === 'GET')) {
    const recs = readJson('cropRecommendations.json') || [];
    return sendJson(res, 200, {
      topCrop: recs[0] || { crop: 'Wheat', confidence: 92, suitability: 'Highly Suitable' },
      rankedRecommendations: recs,
    });
  }

  // ── Crop Requirements & Comparison ────────────────────────
  if (pathname === '/api/crop/requirements' && method === 'GET') {
    const reqs = readJson('cropRequirements.json') || {};
    return sendJson(res, 200, reqs);
  }

  if (pathname === '/api/crop/compare' && method === 'POST') {
    const body = await parseBody(req);
    const cropKey = body.crop || 'rice';
    const reqs = readJson('cropRequirements.json') || {};
    const soil = readJson('soil.json') || {};
    const profile = reqs[cropKey] || reqs['rice'];

    return sendJson(res, 200, {
      crop: profile,
      currentSoil: soil.metrics,
      calculatedAt: new Date().toISOString(),
    });
  }

  // ── Disease Detection ─────────────────────────────────────
  if (pathname === '/api/disease/history' && method === 'GET') {
    const diseaseData = readJson('diseases.json') || {};
    return sendJson(res, 200, diseaseData.history || []);
  }

  if (pathname === '/api/disease/common' && method === 'GET') {
    const diseaseData = readJson('diseases.json') || {};
    return sendJson(res, 200, diseaseData.commonDiseases || []);
  }

  if (pathname === '/api/disease/detect' && method === 'POST') {
    const body = await parseBody(req);
    const crop = body.crop || 'Wheat';
    return sendJson(res, 200, {
      id: `DET-${Math.floor(1000 + Math.random() * 9000)}`,
      crop,
      disease: 'Yellow Rust (Puccinia striiformis)',
      confidence: 94.6,
      severity: 'Moderate',
      detectedAt: 'Just now',
      status: 'analyzed',
      symptoms: 'Yellowish-orange powdery pustules arranged in long stripes on leaves.',
      treatment: 'Spray Propiconazole 25% EC @ 1ml/litre of water immediately. Ensure full leaf coverage.',
      prevention: 'Use certified rust-resistant wheat varieties (e.g., HD-2967, DBW-187). Avoid excessive nitrogen.',
    });
  }

  // ── User Profile ──────────────────────────────────────────
  if (pathname === '/api/user/profile' && method === 'GET') {
    const profile = readJson('profile.json') || {};
    return sendJson(res, 200, profile);
  }

  if (pathname === '/api/user/profile' && method === 'PUT') {
    const body = await parseBody(req);
    const current = readJson('profile.json') || {};
    const updated = { ...current, ...body };
    writeJson('profile.json', updated);
    return sendJson(res, 200, updated);
  }

  // 404 Not Found
  return sendJson(res, 404, {
    error: 'Not Found',
    message: `Endpoint ${pathname} with method ${method} does not exist.`,
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`====================================================`);
  console.log(`  AgriSense Dummy Backend Server Running!`);
  console.log(`  URL: http://127.0.0.1:${PORT}/api/health`);
  console.log(`====================================================`);
});
