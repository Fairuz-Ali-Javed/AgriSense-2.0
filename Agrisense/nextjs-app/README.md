# ⚡ Next.js App — Soil Health Detail

A full-featured, interactive agricultural IoT web application built with Next.js 16, TypeScript, Tailwind CSS v4, and Leaflet.js. Shares the **same earthy agriculture design** as the static frontend.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
# Visit http://localhost:3000

# Build for production (static export)
npm run build
# Output in out/ folder
```

## 🎨 Design System

The app uses **CSS custom properties** for a fully themed earthy palette:

| Theme | Background | Vibe |
|---|---|---|
| 🌙 **Dark** | Deep forest night `#0d1210` | Luminous greens/golds on dark soil |
| ☀️ **Light** | Warm harvest cream `#f7f4ee` | Rich earthy tones on warm background |

**Accent colors:** Forest Greens · Harvest Golds · Earth Browns · Terracotta · Sage

Toggle between themes and languages (English/Hindi) via header buttons.

## 📂 Project Structure

```
nextjs-app/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main page — hero, crops, nutrients, alerts, advice
│   │   ├── layout.tsx            # Root layout — SEO, PWA meta, fonts, theme support
│   │   └── globals.css           # Earthy agriculture design system (dark/light tokens)
│   │
│   ├── components/
│   │   ├── LocationSelector.tsx  # GPS button + interactive map toggle
│   │   ├── MapView.tsx           # Leaflet.js OpenStreetMap with sensor markers
│   │   ├── SoilDashboard.tsx     # Dashboard grid layout (legacy)
│   │   ├── HealthScoreRing.tsx   # SVG health score gauge (legacy)
│   │   ├── GaugeChart.tsx        # Semi-circular gauge (legacy)
│   │   ├── TimelineChart.tsx     # 24h line chart (legacy)
│   │   ├── CropCard.tsx          # Crop card component (legacy)
│   │   ├── AlertBanner.tsx       # Alert component (legacy)
│   │   └── AdvicePanel.tsx       # Advice component (legacy)
│   │
│   └── lib/
│       ├── types.ts              # All TypeScript interfaces
│       ├── i18n.ts               # Bilingual translations (English + Hindi, 60+ strings)
│       ├── mock-data.ts          # 50 IoT sensors, 16 crops database, regional averages
│       └── soil-engine.ts        # Core engine: Haversine, health scoring, crop matching
│
├── docs/
│   └── schema.sql               # PostgreSQL + PostGIS production schema
│
├── public/
│   └── manifest.json             # PWA manifest
│
├── next.config.ts                # Static export configuration
├── tsconfig.json                 # TypeScript config
└── package.json                  # Dependencies and scripts
```

> **Note:** Files marked `(legacy)` are earlier component versions kept for reference. The current page (`page.tsx`) renders all sections inline to match the static frontend design.

## 🧠 How It Works

```
1. User selects location (GPS or map click)
           │
2. fetchSoilData(lat, lng)
   └── Haversine distance → finds nearest sensor within 50km
   └── Returns: pH, Moisture, N, P, K, Temperature
           │
3. analyzeSoilAndRecommend(reading)
   ├── Weighted Health Score (pH 20%, Moisture 25%, N 20%, P 15%, K 20%)
   ├── Crop Matching → Top 3 from 16 crops
   ├── Alert Generation → Threshold-based warnings
   └── Advice Generation → Specific fertilizer/irrigation amounts
           │
4. Dashboard renders with:
   ├── Crop cards with per-nutrient match pills
   ├── Nutrient cards with progress bars + optimal range markers
   ├── Alert banners with severity badges
   └── Advice cards with priority labels
```

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.2.10 | React framework, App Router, static export |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | v4 | Utility-first styling |
| CSS Custom Properties | — | Earthy theme system (dark/light) |
| Leaflet.js | — | Interactive maps (OpenStreetMap) |
| react-leaflet | — | React wrapper for Leaflet |
| Inter + Noto Sans Devanagari | — | Google Fonts for UI typography |

## 🌐 Deployment

This app exports as **fully static HTML/CSS/JS** — no server required:

```bash
npm run build
# Deploy the 'out/' folder to:
# - GitHub Pages
# - Netlify (drag & drop)
# - Vercel
# - Any static file server
```

## 🗄️ Database (Future)

Currently uses in-memory mock data. Production schema at `docs/schema.sql`:
- **5 tables**: sensors, sensor_readings, crops, regional_averages, analysis_logs
- **PostGIS** spatial indexes for fast proximity queries
- **Time-series** partitioning support

## 📜 License

MIT
