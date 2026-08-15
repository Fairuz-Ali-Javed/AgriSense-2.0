# AgriSense — Full Project Architecture & Backend Integration Guide

> **Version:** 2.0  
> **Architecture Style:** Decoupled Modular SPA (Vanilla ES6+) + Pure REST Backend (Node.js / Python / Go compatible)

---

## 1. High-Level Architecture Overview

AgriSense is built with a **strict separation of concerns**:
- **Frontend**: Zero-build Vanilla HTML5, CSS3 Custom Properties, and ES6 Modules with an in-browser Hash Router.
- **Service Layer (`js/services/`)**: The bridge between UI components and backend endpoints. All HTTP communication goes through `js/services/api.js` with built-in offline fallbacks (`js/data/`).
- **Backend (`backend/server.js`)**: Pure REST API service on port 5000 serving JSON data from `backend/data/`. Can be swapped directly with Python FastAPI, Flask, Express, Django, or Go without modifying UI code.

```mermaid
graph TD
    A[Browser UI / SPA Router] --> B[Pages: js/pages/]
    B --> C[Components: js/components/]
    C --> D[Service Layer: js/services/]
    D -->|HTTP REST: port 5000| E[Backend: backend/server.js]
    D -.->|Offline Fallback| F[Local Mock: js/data/]
    E --> G[Data Store: backend/data/*.json]
    E -.->|Future Plug-in| H[Python ML Model / PyTorch]
    E -.->|Future Plug-in| I[IoT Gateway: MQTT / ESP32]
    E -.->|Future Plug-in| J[IMD / Agmarknet Live APIs]
```

---

## 2. Complete Project Directory Structure

```text
├── index.html                        # Main single-page application shell
├── ARCHITECTURE.md                   # This architecture & integration guide
├── assets/                           # Image assets, photos & icons
│   ├── farmer-premium.jpg
│   ├── news-drip-irrigation.jpg
│   ├── news-pm-kisan.jpg
│   └── news-soil-health.jpg
│
├── backend/                          # Backend REST API Server
│   ├── server.js                     # Pure Node.js REST API server (Port 5000)
│   ├── package.json                  # Backend startup scripts
│   ├── README.md                     # Backend setup documentation
│   └── data/                         # JSON Database / Mock Store
│       ├── activity.json             # Recent agricultural activity feed
│       ├── cropRecommendations.json  # AI crop inference results
│       ├── cropRequirements.json     # Agronomic thresholds per crop (N, P, K, pH)
│       ├── diseases.json             # Crop disease diagnostics & treatments
│       ├── market.json               # Mandi prices per quintal & 24h trends
│       ├── news.json                 # Subsidies & government agricultural news
│       ├── profile.json              # Farmer profile, farm size & soil type
│       ├── sensors.json              # IoT soil sensor probe telemetry
│       ├── soil.json                 # Default soil telemetry data
│       └── weather.json              # IMD Agromet 7-day forecast & advisories
│
├── css/                              # Modular CSS Architecture
│   ├── reset.css                     # Modern CSS reset & box-sizing
│   ├── tokens.css                    # Design tokens (colors, spacing, typography)
│   ├── layout.css                    # Grid layout (Sidebar, Main, Right Rail)
│   ├── components/                   # Component-level stylesheets
│   │   ├── ai-chatbot.css
│   │   ├── card.css
│   │   ├── crop-compare.css
│   │   ├── crop-detail-modal.css
│   │   ├── crop-recommendation.css
│   │   ├── feedback-widget.css
│   │   ├── latest-news.css
│   │   ├── market-prices.css
│   │   ├── recent-activity.css
│   │   ├── sidebar.css
│   │   ├── soil-content.css
│   │   ├── topnav.css
│   │   ├── weather-card.css
│   │   └── weather-modal.css
│   └── pages/                        # Page-level stylesheets
│       ├── ai-chatbot.css
│       ├── disease-detection.css
│       ├── market-prices.css
│       ├── my-sensors.css
│       ├── news.css
│       ├── profile.css
│       └── settings.css
│
└── js/                               # Frontend JavaScript (ES6 Modules)
    ├── app.js                        # App bootstrap, shell mounter & global listeners
    ├── router.js                     # Client-side hash router (#dashboard, etc.)
    ├── components/                   # UI Reusable Components
    │   ├── AIChatbot.js
    │   ├── CropCompare.js
    │   ├── CropDetailModal.js
    │   ├── CropRecommendation.js
    │   ├── FeedbackWidget.js
    │   ├── LatestNews.js
    │   ├── MarketPrices.js
    │   ├── RecentActivity.js
    │   ├── Sidebar.js
    │   ├── SoilContent.js
    │   ├── TopNavbar.js
    │   ├── WeatherCard.js
    │   └── WeatherModal.js
    ├── pages/                        # Full Page Compositors (SPA Views)
    │   ├── AIChatbotPage.js
    │   ├── DashboardPage.js
    │   ├── DiseaseDetectionPage.js
    │   ├── MarketPricesPage.js
    │   ├── MySensorsPage.js
    │   ├── NewsPage.js
    │   ├── ProfilePage.js
    │   └── SettingsPage.js
    ├── services/                     # Backend API Communication Layer
    │   ├── activityService.js
    │   ├── api.js                    # Core Fetch HTTP Client (Base URL: :5000/api)
    │   ├── cropService.js
    │   ├── diseaseService.js
    │   ├── newsService.js
    │   ├── sensorService.js
    │   ├── userService.js
    │   └── weatherService.js
    ├── utils/                        # Utilities & Helpers
    │   ├── dom.js                    # DOM querying, event helpers & theme toggle
    │   └── i18n.js                   # Multilingual Vernacular engine (EN, HI, PA, MR)
    └── data/                         # Local Fallback Data Stores (Offline mode)
        ├── activity.js
        ├── cropRecommendations.js
        ├── cropRequirements.js
        ├── market.js
        ├── news.js
        ├── soil.js
        └── weather.js
```

---

## 3. Backend REST API Contract Reference

The backend operates on `http://127.0.0.1:5000/api`. Below is the complete API contract:

| Endpoint | Method | Description | Data File / Source |
|---|---|---|---|
| `/api/health` | `GET` | Server status and uptime | `{ status: "ok" }` |
| `/api/sensor/:id` | `GET` | Real-time IoT soil sensor telemetry | `backend/data/sensors.json` |
| `/api/sensors` | `GET` | List of all registered sensor probes | `backend/data/sensors.json` |
| `/api/crop/recommend` | `POST` / `GET` | AI Crop recommendation based on soil | `backend/data/cropRecommendations.json` |
| `/api/crop/requirements`| `GET` | Min/Max agronomic values per crop | `backend/data/cropRequirements.json` |
| `/api/crop/recommendations`| `GET` | Top 5 ranked crop suitability scores | `backend/data/cropRecommendations.json` |
| `/api/weather` | `GET` | Current weather + 7-Day IMD Agromet | `backend/data/weather.json` |
| `/api/market/prices` | `GET` | APMC Mandi commodity rates | `backend/data/market.json` |
| `/api/disease/diagnose` | `POST` | AI Leaf disease detection inference | `backend/data/diseases.json` |
| `/api/disease/history` | `GET` | Past disease diagnostic scans | `backend/data/diseases.json` |
| `/api/disease/common` | `GET` | Common regional crop diseases | `backend/data/diseases.json` |
| `/api/news` | `GET` | Government schemes & farm news | `backend/data/news.json` |
| `/api/activity` | `GET` | Field action log & sensor syncs | `backend/data/activity.json` |
| `/api/user/profile` | `GET` / `PUT` | Farmer details, farm size & soil | `backend/data/profile.json` |

---

## 4. How to Make Backend Changes Directly

### A. Modifying or Adding Mock Data
If you only need to change sample values (e.g. adding new crops, updating Mandi prices, changing farmer details):
1. Navigate to [`backend/data/`](file:///c:/lectures/DSA/New%20folder/backend/data/).
2. Edit the corresponding `.json` file (e.g. `market.json`, `cropRequirements.json`, `weather.json`).
3. Save the file. Changes are reflected on next API call immediately without server rebuild.

### B. Adding a New REST API Route in Node.js
If you want to add a new endpoint (e.g. `/api/irrigation/schedule`):
1. In [`backend/server.js`](file:///c:/lectures/DSA/New%20folder/backend/server.js), add a route handler:
```javascript
if (pathname === '/api/irrigation/schedule' && method === 'GET') {
  const data = readJson('irrigation.json') || [];
  return sendJson(res, 200, data);
}
```
2. Create `backend/data/irrigation.json` with the required JSON payload.
3. In [`js/services/`](file:///c:/lectures/DSA/New%20folder/js/services/), create or update the service function:
```javascript
import { api } from './api.js';

export async function fetchIrrigationSchedule() {
  return await api.get('/irrigation/schedule');
}
```

### C. Replacing with Python FastAPI / Flask
If you wish to run a Python backend for ML inference:
1. Create a `main.py`:
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/weather")
def get_weather():
    return {"currentTemp": 32, "condition": "Partly Cloudy", ...}

@app.post("/api/crop/recommend")
def predict_crop(soil_data: dict):
    # Run your scikit-learn / XGBoost model here
    prediction = ml_model.predict([soil_data["nitrogen"], soil_data["phosphorus"], ...])
    return {"topCrop": {"crop": prediction, "confidence": 94}}
```
2. Run on port 5000: `uvicorn main:app --port 5000 --reload`.
3. The frontend will connect automatically without changing a single line of JavaScript!

### D. Connecting Real IoT Sensor Gateways (ESP32 / LoRaWAN)
1. Have your ESP32 micro-controller send HTTP POST requests or MQTT messages to your backend:
```http
POST /api/sensor/SN-AX12B7
Content-Type: application/json

{
  "metrics": {
    "moisture": "28%",
    "soilTemp": "24°C",
    "nitrogen": "62 kg/ha",
    "phosphorus": "38 kg/ha",
    "potassium": "260 kg/ha",
    "ph": "6.6",
    "ec": "1.1 dS/m",
    "organicMatter": "2.3%"
  }
}
```
2. In `backend/server.js` (or your Python/Node server), save the incoming sensor metrics to `sensors.json` or a database (PostgreSQL / MongoDB).
3. The frontend Dashboard and "My Sensors" page will automatically query and display the live readings.

### E. Changing API Base URL for Production
To deploy the backend to a remote server (e.g. AWS, Render, Heroku, Railway):
1. Open [`js/services/api.js`](file:///c:/lectures/DSA/New%20folder/js/services/api.js).
2. Change `BASE_URL`:
```javascript
const BASE_URL = window.AGRISENSE_API_URL || 'https://api.yourdomain.com/api';
```

---

## 5. Summary Checklist for Future Developers

- ✅ **No Build Step Required**: Open `index.html` via any HTTP server (`python -m http.server 5500` or VS Code Live Server).
- ✅ **API First**: UI never imports backend code directly. All data flows through `js/services/`.
- ✅ **Offline Resilient**: If the backend is temporarily stopped, frontend services fall back to `js/data/` seamlessly.
- ✅ **Multilingual Built-In**: All new text strings should be added to [`js/utils/i18n.js`](file:///c:/lectures/DSA/New%20folder/js/utils/i18n.js) using the `t('key')` helper.
