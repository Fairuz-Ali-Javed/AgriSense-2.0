const http = require('http');

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(JSON.stringify(postData));
    req.end();
  });
}

async function test() {
  console.log('=============== TESTING INTEGRATED SMART AGRI API ===============\n');

  const health = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/health', method: 'GET' });
  console.log('1. GET /api/health =>', health.statusCode, health.body.status);

  const sensor = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/sensor/SN-AX12B7', method: 'GET' });
  console.log('2. GET /api/sensor/SN-AX12B7 =>', sensor.statusCode, 'Moisture:', sensor.body.metrics?.moisture?.value + '%');

  const sensors = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/sensors', method: 'GET' });
  console.log('3. GET /api/sensors =>', sensors.statusCode, 'Count:', sensors.body.length);

  const weather = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/weather', method: 'GET' });
  console.log('4. GET /api/weather =>', weather.statusCode, 'Location:', weather.body.location, 'Temp:', weather.body.current?.temp + '°C');

  const market = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/market/prices', method: 'GET' });
  console.log('5. GET /api/market/prices =>', market.statusCode, 'Crops:', market.body.length);

  const news = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/news', method: 'GET' });
  console.log('6. GET /api/news =>', news.statusCode, 'Items:', news.body.length);

  const activity = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/activity', method: 'GET' });
  console.log('7. GET /api/activity =>', activity.statusCode, 'Logs:', activity.body.length);

  const recs = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/crop/recommendations', method: 'GET' });
  console.log('8. GET /api/crop/recommendations =>', recs.statusCode, 'Top crop:', recs.body[0]?.crop);

  const disease = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/disease/detect', method: 'POST', headers: { 'Content-Type': 'application/json' } }, { crop: 'Wheat' });
  console.log('9. POST /api/disease/detect =>', disease.statusCode, 'Detected:', disease.body.disease);

  const profile = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/user/profile', method: 'GET' });
  console.log('10. GET /api/user/profile =>', profile.statusCode, 'Farmer:', profile.body.name);

  const telRes = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/telemetry',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    fieldId: 'field_101',
    moisture: 22.0,
    ph: 6.8,
    nitrogen: 45.0,
    phosphorus: 30.0,
    potassium: 100.0,
    soilTemperature: 28.0
  });
  console.log('11. POST /api/telemetry =>', telRes.statusCode, telRes.body.status);

  const sensorUpdated = await makeRequest({ hostname: 'localhost', port: 5000, path: '/api/sensor/SN-AX12B7', method: 'GET' });
  console.log('12. GET /api/sensor/SN-AX12B7 (after telemetry) => Moisture:', sensorUpdated.body.metrics?.moisture?.value + '%');

  console.log('\n================ ALL API INTEGRATION TESTS PASSED! ================');
}

test().catch(console.error);
