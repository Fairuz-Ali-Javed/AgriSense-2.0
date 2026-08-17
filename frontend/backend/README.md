# AgriSense — Backend API Documentation

This directory contains the standalone dummy backend for AgriSense.

## Running the Backend

```bash
# From project root
node backend/server.js

# Or from backend folder
cd backend
node server.js
```

Runs at: `http://127.0.0.1:5000/api`

---

## API Endpoints

| Endpoint | Method | Description | Future Replacement |
|---|---|---|---|
| `/api/health` | `GET` | Server status check | Standard health endpoint |
| `/api/sensor/:id` | `GET` | Live soil metrics for a sensor | IoT sensor telemetry ingestion |
| `/api/sensors` | `GET` | All registered farmer sensors | IoT device management DB |
| `/api/weather` | `GET` | Current weather & 4-day forecast | OpenWeatherMap / IMD API |
| `/api/market/prices` | `GET` | Current APMC / Mandi market rates | eNAM / Agmarknet API |
| `/api/news` | `GET` | Agriculture news & government schemes | CMS / RSS Feed scraper |
| `/api/activity` | `GET` | Recent user/system audit activity | MongoDB / Postgres logs |
| `/api/crop/recommendations` | `GET` | Ranked top 5 crop suitability recommendations | Trained ML Crop Recommendation Model (e.g. Random Forest / XGBoost) |
| `/api/crop/recommend` | `POST` | Predict top crop from sensor soil values | ML Model Inference endpoint |
| `/api/crop/requirements` | `GET` | Soil nutrient requirement map by crop | Agronomy reference database |
| `/api/crop/compare` | `POST` | Compare current soil against target crop | Rule-based crop comparison engine |
| `/api/disease/detect` | `POST` | Plant leaf disease classification from photo | CNN / Vision Transformer ML Model (e.g. ResNet/MobileNet) |
| `/api/disease/history` | `GET` | Previous scan history | User diagnostic scan logs |
| `/api/user/profile` | `GET`, `PUT` | Farmer profile and farm information | User Authentication & Profile DB |

---

## Integrating Real ML / IoT Models

To connect your real ML models later:
1. Replace the handlers in `backend/server.js` (or replace with FastAPI / Flask / Express).
2. For `/api/crop/recommend`: load your `.pkl` / `.onnx` model and pass `[N, P, K, temperature, humidity, ph, rainfall]`.
3. For `/api/disease/detect`: accept `multipart/form-data` image upload and pass through your PyTorch/TensorFlow CNN.
4. Keep the JSON response schema identical so the frontend UI works with zero modifications!
