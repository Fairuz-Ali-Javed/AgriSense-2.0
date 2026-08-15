# 🌾 Static Frontend — Soil Health Detail

A **zero-dependency**, single-file static frontend for the Soil Health Detail platform. No build tools, no frameworks — just clean HTML + CSS with minimal toggle JS.

## ✨ Features

- **🌾 Recommended Crops** — Top 3 crop cards with suitability scores and per-nutrient match pills (Ideal / OK / Low)
- **📊 Soil Nutrient Status** — 6 nutrient cards for pH, Moisture, Nitrogen, Phosphorus, Potassium, and Temperature with progress bars and optimal range markers
- **🔔 Alerts** — Warning banners for nutrients below optimal levels
- **📋 Actionable Advice** — Specific fertilizer amounts and irrigation recommendations with priority badges
- **🌙 Dark / ☀️ Light Theme** — Toggle between deep forest night and warm harvest cream themes
- **🌐 English / हिंदी** — Full bilingual support — every label, heading, and description

## 🎨 Color Palette

An earthy agriculture palette that evokes farming and nature:

| Family | Colors | Used For |
|---|---|---|
| 🌲 Forest Greens | `#4a9e68` `#2d7a4f` `#1f5f3b` | Ideal status, score badges, rank badges |
| 🌾 Harvest Golds | `#e6b830` `#c9982a` `#f5d778` | Warnings, OK status, alert badges |
| 🏔️ Earth Browns | `#a07850` `#7a5a3a` `#5c3f28` | Potassium bars, earthy accents |
| 🧱 Terracotta | `#cd7b5b` `#b5654a` | Low/poor indicators, temperature |
| 🌿 Sage | `#8faa7c` `#6d8e5e` | Supporting green tones |

**Dark theme:** Deep forest night (`#0d1210`) — luminous accents on dark background  
**Light theme:** Warm harvest cream (`#f7f4ee`) — rich tones on warm background

## 🚀 How to Run

```bash
# Option 1: Just open the file directly in your browser
open index.html

# Option 2: Serve locally
npx serve . -p 5000
# Visit http://localhost:5000
```

## 📁 Files

```
static-frontend/
├── index.html    # Complete self-contained page (HTML + CSS + toggle JS)
└── README.md     # This file
```

## 🔧 How Toggles Work

- **Theme Toggle:** Flips `data-theme="dark"` / `"light"` on `<html>` → all CSS custom properties swap instantly
- **Language Toggle:** Flips `data-lang="en"` / `"hi"` → CSS rules show/hide `<span class="en">` and `<span class="hi">` elements

That's it — one file, zero dependencies! 🌱
