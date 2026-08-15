# 🌱 Soil Health Detail

**Real-time soil health monitoring & crop recommendation platform powered by IoT sensors.**

A farmer-first web application that analyzes soil nutrient data from IoT sensors and provides instant crop recommendations, health alerts, and actionable farming advice — available in **English** and **Hindi**, with **Dark** and **Light** themes.

---

## 🎨 Design Philosophy

Both versions share a **unified earthy agriculture color palette** inspired by the Indian farming landscape:

| Color Family | Hex Values | Usage |
|---|---|---|
| 🌲 **Forest Greens** | `#6abe83` `#4a9e68` `#2d7a4f` `#1f5f3b` | Ideal status, scores, rank badges, primary accents |
| 🌾 **Harvest Golds** | `#f5d778` `#e6b830` `#c9982a` `#a67c1c` | Warnings, OK status, alert badges, medium priority |
| 🏔️ **Earth Browns** | `#c09a6b` `#a07850` `#7a5a3a` `#5c3f28` | Potassium bars, earthy accents |
| 🧱 **Terracotta** | `#cd7b5b` `#b5654a` | Low/poor status indicators, temperature |
| 🌿 **Sage** | `#8faa7c` `#6d8e5e` | Supporting green tones |

**Themes:**
- 🌙 **Dark** — Deep forest night (`#0d1210`) with luminous earthy accents
- ☀️ **Light** — Warm harvest cream (`#f7f4ee`) with rich earthy accents

---

## 📂 Project Structure

```
soil-health-detail/
│
├── 📄 README.md                          # Project overview (you are here)
├── 📄 .gitignore
│
├── 📁 static-frontend/                   # 🌾 Lightweight HTML + CSS version
│   ├── 📄 index.html                     # Single-file app (zero dependencies)
│   └── 📄 README.md
│
└── 📁 nextjs-app/                        # ⚡ Full-featured Next.js application
    ├── 📄 README.md
    ├── 📄 package.json
    ├── 📄 next.config.ts
    ├── 📄 tsconfig.json
    ├── 📁 src/
    │   ├── 📁 app/                       # Page, layout, global CSS
    │   ├── 📁 components/                # UI components (Map, LocationSelector)
    │   └── 📁 lib/                       # Soil engine, mock data, types, i18n
    ├── 📁 docs/
    │   └── 📄 schema.sql                 # PostgreSQL + PostGIS production schema
    └── 📁 public/
        └── 📄 manifest.json              # PWA manifest
```

---

## 🌾 Version 1: Static Frontend (`static-frontend/`)

A **zero-dependency**, single HTML file with embedded CSS. No build tools, no frameworks.

### Features
- 🌾 **Recommended Crops** — Top 3 crop cards with per-nutrient match indicators (Ideal / OK / Low)
- 📊 **Soil Nutrient Status** — 6 nutrient cards (pH, Moisture, N, P, K, Temperature) with progress bars and optimal range markers
- 🔔 **Alerts** — Warning banners for nutrients below optimal levels
- 📋 **Actionable Advice** — Fertilizer and irrigation recommendations with priority badges
- 🌙☀️ **Dark / Light Theme** — Earthy color palette toggle
- 🌐 **Bilingual** — English ↔ Hindi toggle
- 📱 **Responsive** — Mobile, tablet, and desktop layouts

### How to Run
```bash
# Just open the file
open static-frontend/index.html

# Or serve locally
npx serve static-frontend -p 5000
# Visit http://localhost:5000
```

---

## ⚡ Version 2: Next.js App (`nextjs-app/`)

A **full-featured**, interactive application with the **same visual design** as the static version, plus GPS location detection, interactive maps, and a client-side IoT soil analysis engine.

### Tech Stack
| Technology | Purpose |
|---|---|
| Next.js 16 | React framework with App Router |
| TypeScript | Type-safe development |
| Tailwind CSS v4 | Utility-first styling |
| Leaflet.js | Interactive OpenStreetMap |
| CSS Custom Properties | Earthy theme system (dark/light) |

### Features
Everything in the static version **plus**:
- 📍 **GPS Location Detection** — Auto-detect farmer's location
- 🗺️ **Interactive Map** — Leaflet.js with click-to-pin and sensor markers
- 📡 **50 IoT Sensors** — Simulated across major Indian states
- 🎯 **Smart Crop Matching** — Haversine-based sensor lookup + weighted health scoring
- 🧠 **Client-Side Engine** — All analysis runs in-browser (no backend needed)
- 💾 **Offline Cache** — Last results saved to localStorage
- 📱 **PWA Ready** — Installable web app with manifest

### How to Run
```bash
cd nextjs-app
npm install
npm run dev
# Visit http://localhost:3000
```

### Build for Production
```bash
npm run build
# Static output in nextjs-app/out/
npx serve out
```

### Architecture
```
User selects location (GPS or map click)
        │
        ▼
  fetchSoilData(lat, lng)         ← Haversine sensor lookup
        │                           (50 sensors, 50km radius)
        ▼
  analyzeSoilAndRecommend()       ← Weighted health score
        │                           Crop matching (16 crops)
        ▼                           Alert & advice generation
  Dashboard renders
  ├── Crop Cards (top 3 with match pills)
  ├── Nutrient Cards (progress bars + optimal range)
  ├── Alert Banners (severity badges)
  └── Advice Panel (priority-coded recommendations)
```

### File Reference

| File | Description |
|---|---|
| `src/app/page.tsx` | Main page — hero, crops, nutrients, alerts, advice |
| `src/app/layout.tsx` | Root layout — SEO, PWA, fonts, theme support |
| `src/app/globals.css` | Earthy agriculture design system (dark/light tokens) |
| `src/lib/types.ts` | TypeScript interfaces for all data models |
| `src/lib/i18n.ts` | Bilingual translation dictionary (60+ strings) |
| `src/lib/mock-data.ts` | 50 IoT sensors, 16 crop database, regional averages |
| `src/lib/soil-engine.ts` | Core engine: Haversine, health scoring, crop matching |
| `src/components/LocationSelector.tsx` | GPS button + interactive map toggle |
| `src/components/MapView.tsx` | Leaflet.js map with sensor markers |
| `docs/schema.sql` | PostgreSQL + PostGIS production schema (5 tables) |

---

## 🗄️ Database Schema (Future)

The `nextjs-app/docs/schema.sql` file contains a production-ready PostgreSQL + PostGIS schema:
- **sensors** — IoT device registry with spatial index
- **sensor_readings** — Time-series soil measurements
- **crops** — Crop requirements database with Hindi names
- **regional_averages** — Fallback data by geographic region
- **analysis_logs** — History of analyses performed

Currently using in-memory mock data. Ready to connect to a real database.

---

## 🌐 Deployment

### Static Frontend
Deploy `static-frontend/index.html` to any static host:
- **GitHub Pages** — Push and enable Pages
- **Netlify** — Drag & drop the folder
- **Vercel** — Import the folder

### Next.js App
```bash
cd nextjs-app
npm run build
# Deploy the 'out/' folder to any static host
```

---

## 📜 License

MIT License — Free to use, modify, and distribute.

---

## 🙏 Acknowledgments

- **OpenStreetMap** — Map tiles
- **Leaflet.js** — Interactive maps
- **Google Fonts** — Inter & Noto Sans Devanagari typography

---

<p align="center">
  <b>🌱 Built for Indian Farmers · किसानों के लिए बनाया गया 🌾</b>
</p>
