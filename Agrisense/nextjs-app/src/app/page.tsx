'use client';

// ============================================================
// Soil Health Detail — Main Application Page
// Matches the static frontend design with dynamic IoT data
// ============================================================

import { useState, useCallback, useEffect } from 'react';
import { Language, LocationData, SoilHealthResult, AnalysisResult } from '@/lib/types';
import { translations } from '@/lib/i18n';
import { fetchSoilData, analyzeSoilAndRecommend } from '@/lib/soil-engine';
import dynamic from 'next/dynamic';

// Lazy-load map to avoid SSR issues with Leaflet
const LocationSelector = dynamic(() => import('@/components/LocationSelector'), { ssr: false });

type AppState = 'idle' | 'loading' | 'dashboard' | 'error';

const CACHE_KEY = 'soil-health-cache';

function loadCachedData(): { soilData: SoilHealthResult; analysis: AnalysisResult; location: LocationData } | null {
  try {
    if (typeof window === 'undefined') return null;
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    return JSON.parse(cached);
  } catch {
    return null;
  }
}

function saveCachedData(soilData: SoilHealthResult, analysis: AnalysisResult, location: LocationData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ soilData, analysis, location }));
  } catch { /* ignore */ }
}

// ── Nutrient config for rendering ──
const nutrientConfig = [
  { key: 'pH', field: 'pH' as const, icon: '⚗️', iconClass: 'bg-purple-500/15', unit: 'pH', min: 3, max: 10, optLeft: 36, optWidth: 28, barClass: 'bar-ph',
    labelEn: 'pH Level', labelHi: 'pH स्तर', lowEn: '3.0 (Acidic)', lowHi: '3.0 (अम्लीय)', highEn: '10.0 (Alkaline)', highHi: '10.0 (क्षारीय)', optMin: 5.5, optMax: 7.5 },
  { key: 'moisture', field: 'moisture' as const, icon: '💧', iconClass: 'bg-sky-500/15', unit: '%', min: 0, max: 100, optLeft: 35, optWidth: 30, barClass: 'bar-moisture',
    labelEn: 'Moisture', labelHi: 'नमी', lowEn: '0% (Dry)', lowHi: '0% (सूखा)', highEn: '100% (Saturated)', highHi: '100% (संतृप्त)', optMin: 35, optMax: 65 },
  { key: 'nitrogen', field: 'nitrogen' as const, icon: '🧪', iconClass: 'bg-[rgba(74,158,104,0.15)]', unit: 'kg/ha', min: 0, max: 500, optLeft: 40, optWidth: 24, barClass: 'bar-nitrogen',
    labelEn: 'Nitrogen (N)', labelHi: 'नाइट्रोजन (N)', lowEn: '0', lowHi: '0', highEn: '500 kg/ha', highHi: '500 kg/ha', optMin: 200, optMax: 320 },
  { key: 'phosphorus', field: 'phosphorus' as const, icon: '💊', iconClass: 'bg-yellow-500/15', unit: 'kg/ha', min: 0, max: 100, optLeft: 30, optWidth: 25, barClass: 'bar-phosphorus',
    labelEn: 'Phosphorus (P)', labelHi: 'फॉस्फोरस (P)', lowEn: '0', lowHi: '0', highEn: '100 kg/ha', highHi: '100 kg/ha', optMin: 30, optMax: 55 },
  { key: 'potassium', field: 'potassium' as const, icon: '🧂', iconClass: 'bg-orange-500/15', unit: 'kg/ha', min: 0, max: 400, optLeft: 35, optWidth: 23, barClass: 'bar-potassium',
    labelEn: 'Potassium (K)', labelHi: 'पोटैशियम (K)', lowEn: '0', lowHi: '0', highEn: '400 kg/ha', highHi: '400 kg/ha', optMin: 140, optMax: 230 },
  { key: 'temperature', field: 'temperature' as const, icon: '🌡️', iconClass: 'bg-[rgba(205,123,91,0.15)]', unit: '°C', min: 10, max: 45, optLeft: 29, optWidth: 29, barClass: 'bar-temp',
    labelEn: 'Soil Temperature', labelHi: 'मिट्टी का तापमान', lowEn: '10°C', lowHi: '10°C', highEn: '45°C', highHi: '45°C', optMin: 20, optMax: 30 },
];

export default function Home() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [location, setLocation] = useState<LocationData | null>(null);
  const [soilData, setSoilData] = useState<SoilHealthResult | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const t = translations[lang];

  // Load cache on startup
  useEffect(() => {
    const cached = loadCachedData();
    if (cached) {
      setSoilData(cached.soilData);
      setAnalysis(cached.analysis);
      setLocation(cached.location);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  }, [theme]);

  const toggleLang = useCallback(() => {
    setLang((l) => (l === 'en' ? 'hi' : 'en'));
  }, []);

  const processLocation = useCallback(async (loc: LocationData) => {
    setAppState('loading');
    setErrorMsg('');
    setLocation(loc);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const soilResult = fetchSoilData(loc.lat, loc.lng);
      const analysisResult = analyzeSoilAndRecommend(soilResult.reading);
      setSoilData(soilResult);
      setAnalysis(analysisResult);
      setAppState('dashboard');
      saveCachedData(soilResult, analysisResult, loc);
    } catch (error) {
      const cached = loadCachedData();
      if (cached) {
        setSoilData(cached.soilData);
        setAnalysis(cached.analysis);
        setAppState('dashboard');
        setErrorMsg(t.networkError);
      } else {
        setAppState('error');
        setErrorMsg(error instanceof Error ? error.message : 'An unexpected error occurred');
      }
    }
  }, [t.networkError]);

  const handleChangeLocation = useCallback(() => {
    setAppState('idle');
    setSoilData(null);
    setAnalysis(null);
    setLocation(null);
  }, []);

  // Helper: get nutrient status
  const getStatus = (value: number, min: number, max: number) => {
    return value >= min && value <= max ? 'good' : 'warning';
  };

  // Helper: get bar width %
  const getBarWidth = (value: number, min: number, max: number) => {
    return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  };

  const reading = soilData?.reading;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <div className="bg-effects" aria-hidden="true" />

      {/* ═══════════════ HEADER ═══════════════ */}
      <header className="app-header">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] flex items-center justify-center text-base"
              style={{ background: 'linear-gradient(135deg, var(--forest-500), var(--forest-600))', boxShadow: '0 4px 14px rgba(45,122,79,0.3)' }}>
              🌱
            </div>
            <span className="font-bold text-base">
              {lang === 'en' ? 'Soil Health Detail' : 'मृदा स्वास्थ्य विवरण'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(45,122,79,0.1)', border: '1px solid rgba(45,122,79,0.2)' }}>
              <div className="w-[7px] h-[7px] rounded-full animate-pulse-dot" style={{ background: 'var(--forest-400)' }} />
              <span className="text-[0.65rem] font-semibold uppercase tracking-wider" style={{ color: 'var(--forest-400)' }}>
                {lang === 'en' ? 'IoT Sensors' : 'IoT सेंसर'}
              </span>
            </div>

            {/* Language toggle */}
            <button className="toggle-btn" onClick={toggleLang}>
              <span className="text-[0.95rem]">🌐</span>
              <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
            </button>

            {/* Theme toggle */}
            <button className="toggle-btn" onClick={toggleTheme}>
              <span className="text-[0.95rem]">{theme === 'dark' ? '☀️' : '🌙'}</span>
              <span>{theme === 'dark' ? (lang === 'en' ? 'Light' : 'लाइट') : (lang === 'en' ? 'Dark' : 'डार्क')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════ MAIN ═══════════════ */}
      <main className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10">

        {/* ── IDLE: Hero + Location Selector ── */}
        {appState === 'idle' && (
          <div className="animate-fade-in">
            {/* Hero */}
            <section className="text-center mb-10">
              <h1 className="text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-tight mb-3 tracking-tight">
                <span style={{ background: 'linear-gradient(135deg, var(--forest-400), var(--gold-400))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {lang === 'en' ? 'Smart Farming,' : 'स्मार्ट खेती,'}
                </span>
                {lang === 'en' ? ' Healthy Soil' : ' स्वस्थ मिट्टी'}
              </h1>
              <p className="text-lg max-w-[540px] mx-auto" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'en'
                  ? 'Real-time soil health monitoring powered by IoT sensors — instant crop recommendations and actionable advice.'
                  : 'IoT सेंसर द्वारा संचालित रियल-टाइम मिट्टी स्वास्थ्य निगरानी — तत्काल फसल सुझाव और कार्रवाई योग्य सलाह।'}
              </p>
            </section>

            {/* Location Selector */}
            <div className="flex justify-center">
              <LocationSelector onLocationSelected={processLocation} lang={lang} />
            </div>
          </div>
        )}

        {/* ── LOADING ── */}
        {appState === 'loading' && (
          <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 animate-fade-in">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 spinner-outer" />
              <div className="absolute inset-0 w-20 h-20 rounded-full border-4 spinner-inner border-t-transparent animate-spin" />
              <div className="absolute inset-2 w-16 h-16 rounded-full border-4 spinner-ring border-b-transparent animate-spin" style={{ animationDirection: 'reverse' }} />
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold">{t.loading}</p>
              {location && (
                <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                  📌 {location.lat.toFixed(4)}°N, {location.lng.toFixed(4)}°E
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── ERROR ── */}
        {appState === 'error' && (
          <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(181,101,74,0.1)', border: '1px solid rgba(181,101,74,0.2)' }}>
              <span className="text-4xl">❌</span>
            </div>
            <div className="text-center max-w-md">
              <h2 className="text-xl font-bold mb-2">
                {lang === 'hi' ? 'कुछ गलत हुआ' : 'Something Went Wrong'}
              </h2>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>{errorMsg}</p>
              <button onClick={handleChangeLocation}
                className="px-6 py-3 rounded-xl text-white font-bold transition-all duration-300 gps-btn">
                {t.tryAgain}
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ DASHBOARD ═══════════════ */}
        {appState === 'dashboard' && reading && analysis && soilData && (
          <div className="animate-fade-in">
            {/* Network error toast */}
            {errorMsg && (
              <div className="mb-6 flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
                style={{ background: 'var(--alert-warn-bg)', border: '1px solid var(--alert-warn-border)', color: 'var(--gold-400)' }}>
                ⚠️ {errorMsg}
                <button onClick={() => setErrorMsg('')} className="ml-auto font-bold">×</button>
              </div>
            )}

            {/* Hero */}
            <section className="text-center mb-8">
              <h1 className="text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-tight mb-3 tracking-tight">
                <span style={{ background: 'linear-gradient(135deg, var(--forest-400), var(--gold-400))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {lang === 'en' ? 'Smart Farming,' : 'स्मार्ट खेती,'}
                </span>
                {lang === 'en' ? ' Healthy Soil' : ' स्वस्थ मिट्टी'}
              </h1>
              <div className="inline-flex items-center gap-2 mt-2 px-5 py-2 rounded-2xl"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                📌 {location?.lat.toFixed(4)}°N, {location?.lng.toFixed(4)}°E
                <button onClick={handleChangeLocation} className="ml-2 text-xs font-semibold" style={{ color: 'var(--forest-400)' }}>
                  {lang === 'en' ? '(Change)' : '(बदलें)'}
                </button>
              </div>
            </section>

            {/* Sensor Bar */}
            <div className="flex flex-wrap gap-3 mb-8 justify-center">
              <div className="sensor-tag">
                <div className="w-1.5 h-1.5 rounded-full animate-pulse-dot" style={{ background: 'var(--forest-400)' }} />
                {lang === 'en' ? 'Live Data' : 'लाइव डेटा'}
              </div>
              <div className="sensor-tag">
                📡 {soilData.nearestSensorId || 'Regional Avg'} — {soilData.sensorDistance ? `${soilData.sensorDistance.toFixed(1)} km` : 'N/A'}
              </div>
              <div className="sensor-tag">🕐 {lang === 'en' ? 'Updated: Just now' : 'अपडेट: अभी'}</div>
            </div>

            {/* ── RECOMMENDED CROPS ── */}
            <section className="mb-10">
              <h2 className="flex items-center gap-2.5 text-lg font-bold mb-3">
                <span className="text-xl">🌾</span>
                {lang === 'en' ? 'Recommended Crops' : 'अनुशंसित फसलें'}
              </h2>
              <p className="text-xs mb-5 -mt-1" style={{ color: 'var(--text-muted)' }}>
                {lang === 'en' ? 'Top crops suited for your current soil conditions' : 'आपकी वर्तमान मिट्टी की स्थिति के लिए शीर्ष उपयुक्त फसलें'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {analysis.crops.slice(0, 3).map((rec, i) => {
                  const matchEntries = Object.entries(rec.matchDetails) as [string, 'ideal' | 'acceptable' | 'poor'][];
                  return (
                  <article key={rec.crop.name} className={`soil-card ${i === 0 ? 'primary' : ''}`}>
                    <div className="absolute -top-2.5 -left-2 w-8 h-8 rounded-[10px] flex items-center justify-center text-[0.8rem] font-extrabold text-white"
                      style={{ background: 'linear-gradient(135deg, var(--forest-500), var(--forest-700))', boxShadow: '0 4px 12px rgba(45,122,79,0.35)' }}>
                      {i + 1}
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3.5">
                        <span className="text-4xl">{rec.crop.icon}</span>
                        <div>
                          <h3 className="text-lg font-bold">{lang === 'en' ? rec.crop.name : rec.crop.nameHi}</h3>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {lang === 'en' ? `Season: ${rec.crop.season}` : `मौसम: ${rec.crop.seasonHi}`}
                          </p>
                        </div>
                      </div>
                      <div className="px-3.5 py-1.5 rounded-2xl text-[0.85rem] font-bold text-white"
                        style={{ background: rec.suitabilityScore >= 80
                          ? 'linear-gradient(135deg, var(--forest-500), var(--forest-600))'
                          : 'linear-gradient(135deg, var(--gold-500), var(--gold-600))' }}>
                        {rec.suitabilityScore}%
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {matchEntries.map(([metric, status]) => (
                        <span key={metric} className="match-pill">
                          <span className="w-1.5 h-1.5 rounded-full" style={{
                            background: status === 'ideal' ? 'var(--forest-400)' : status === 'acceptable' ? 'var(--gold-400)' : 'var(--terracotta-400)'
                          }} />
                          <span style={{ color: 'var(--text-muted)' }}>{metric}</span>
                          <span className="font-semibold" style={{
                            color: status === 'ideal' ? 'var(--forest-400)' : status === 'acceptable' ? 'var(--gold-400)' : 'var(--terracotta-400)'
                          }}>
                            {lang === 'en'
                              ? (status === 'ideal' ? 'Ideal' : status === 'acceptable' ? 'OK' : 'Low')
                              : (status === 'ideal' ? 'आदर्श' : status === 'acceptable' ? 'ठीक' : 'कम')}
                          </span>
                        </span>
                      ))}
                    </div>
                  </article>
                  );
                })}
              </div>
            </section>

            {/* ── SOIL NUTRIENT STATUS ── */}
            <section className="mb-10">
              <h2 className="flex items-center gap-2.5 text-lg font-bold mb-3">
                <span className="text-xl">📊</span>
                {lang === 'en' ? 'Soil Nutrient Status' : 'मिट्टी पोषक तत्व स्थिति'}
              </h2>
              <p className="text-xs mb-5 -mt-1" style={{ color: 'var(--text-muted)' }}>
                {lang === 'en'
                  ? `Present nutrition conditions from IoT sensor ${soilData.nearestSensorId || 'regional average'}`
                  : `IoT सेंसर ${soilData.nearestSensorId || 'क्षेत्रीय औसत'} से वर्तमान पोषण स्थिति`}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {nutrientConfig.map((n) => {
                  const value = reading[n.field];
                  const status = getStatus(value, n.optMin, n.optMax);
                  const barWidth = getBarWidth(value, n.min, n.max);

                  return (
                    <article key={n.key} className="nutrient-card">
                      <div className="flex items-center gap-2 mb-3.5">
                        <div className={`w-[34px] h-[34px] rounded-[9px] flex items-center justify-center text-[0.95rem] ${n.iconClass}`}>
                          {n.icon}
                        </div>
                        <span className="text-[0.8rem] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'en' ? n.labelEn : n.labelHi}
                        </span>
                      </div>

                      <div>
                        <span className="text-[1.75rem] font-extrabold tracking-tight"
                          style={{ color: status === 'good' ? 'var(--forest-400)' : 'var(--gold-400)' }}>
                          {typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : value}
                        </span>
                        <span className="text-[0.8rem] font-medium ml-1" style={{ color: 'var(--text-muted)' }}>{n.unit}</span>
                      </div>

                      <div className="mt-3.5">
                        <div className="flex justify-between text-[0.65rem] mb-1.5" style={{ color: 'var(--text-muted)' }}>
                          <span>{lang === 'en' ? n.lowEn : n.lowHi}</span>
                          <span>{lang === 'en' ? n.highEn : n.highHi}</span>
                        </div>
                        <div className="nutrient-bar">
                          <div className="nutrient-bar-optimal" style={{ left: `${n.optLeft}%`, width: `${n.optWidth}%` }} />
                          <div className={`nutrient-bar-fill ${n.barClass}`} style={{ width: `${barWidth}%` }} />
                        </div>
                      </div>

                      <p className="mt-2.5 text-[0.7rem] font-medium"
                        style={{ color: status === 'good' ? 'var(--forest-400)' : 'var(--gold-400)' }}>
                        {status === 'good' ? '✓' : '⚠'}{' '}
                        {lang === 'en'
                          ? (status === 'good' ? `Within optimal range (${n.optMin}–${n.optMax})` : `Below optimal (${n.optMin}–${n.optMax})`)
                          : (status === 'good' ? `आदर्श सीमा में (${n.optMin}–${n.optMax})` : `आदर्श से कम (${n.optMin}–${n.optMax})`)}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ── ALERTS ── */}
            {analysis.alerts.length > 0 && (
              <section className="mb-10">
                <h2 className="flex items-center gap-2.5 text-lg font-bold mb-5">
                  <span className="text-xl">🔔</span>
                  {lang === 'en' ? 'Alerts' : 'चेतावनी'}
                </h2>
                <div className="flex flex-col gap-3.5">
                  {analysis.alerts.map((alert, i) => (
                    <article key={i} className={`alert-card ${alert.severity === 'critical' ? 'alert-critical' : 'alert-warning'}`}>
                      <span className="text-2xl flex-shrink-0 mt-0.5">⚠️</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[0.6rem] font-bold uppercase tracking-wider"
                            style={{
                              background: alert.severity === 'critical' ? 'rgba(181,101,74,0.2)' : 'rgba(201,152,42,0.2)',
                              color: alert.severity === 'critical' ? 'var(--terracotta-400)' : 'var(--gold-400)'
                            }}>
                            {lang === 'en' ? alert.severity : (alert.severity === 'critical' ? 'गंभीर' : 'चेतावनी')}
                          </span>
                          <span className="text-[0.6rem] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                            {alert.metric}
                          </span>
                        </div>
                        <h3 className="text-[0.875rem] font-bold mb-1" style={{ color: 'var(--gold-300)' }}>
                          {lang === 'en' ? alert.title : alert.titleHi}
                        </h3>
                        <p className="text-[0.775rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'en' ? alert.message : alert.messageHi}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ── ACTIONABLE ADVICE ── */}
            {analysis.advice.length > 0 && (
              <section className="mb-10">
                <h2 className="flex items-center gap-2.5 text-lg font-bold mb-5">
                  <span className="text-xl">📋</span>
                  {lang === 'en' ? 'Actionable Recommendations' : 'कार्रवाई योग्य सिफारिशें'}
                </h2>
                <div className="flex flex-col gap-3.5">
                  {analysis.advice.map((adv, i) => (
                    <article key={i} className={`advice-card ${adv.priority === 'high' || adv.priority === 'medium' ? 'advice-medium' : 'advice-low'}`}>
                      <span className="text-[1.75rem] flex-shrink-0 mt-0.5">{adv.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5">
                          <h3 className="text-[0.9rem] font-bold">{lang === 'en' ? adv.title : adv.titleHi}</h3>
                          <span className="px-2 py-0.5 rounded-md text-[0.6rem] font-bold uppercase tracking-wide"
                            style={{
                              background: adv.priority === 'low' ? 'rgba(45,122,79,0.15)' : 'rgba(201,152,42,0.15)',
                              color: adv.priority === 'low' ? 'var(--forest-400)' : 'var(--gold-400)'
                            }}>
                            {lang === 'en' ? adv.priority : (adv.priority === 'high' ? 'उच्च' : adv.priority === 'medium' ? 'मध्यम' : 'कम')}
                          </span>
                        </div>
                        <p className="text-[0.8rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'en' ? adv.description : adv.descriptionHi}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="app-footer relative z-10 mt-4">
        <div className="max-w-[1200px] mx-auto px-6 py-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          {lang === 'en'
            ? '© 2026 Soil Health Detail — Powered by IoT Sensor Network'
            : '© 2026 मृदा स्वास्थ्य विवरण — IoT सेंसर नेटवर्क द्वारा संचालित'}
        </div>
      </footer>
    </div>
  );
}
