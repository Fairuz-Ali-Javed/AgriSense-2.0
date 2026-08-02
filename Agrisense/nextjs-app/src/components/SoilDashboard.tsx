'use client';

// ============================================================
// SoilDashboard — Main Dashboard (Responsive)
// Renders health score, gauge charts, timeline, crops, alerts, advice
// ============================================================

import { useState } from 'react';
import { SoilHealthResult, AnalysisResult, Language } from '@/lib/types';
import { translations } from '@/lib/i18n';
import HealthScoreRing from './HealthScoreRing';
import GaugeChart from './GaugeChart';
import TimelineChart from './TimelineChart';
import CropCard from './CropCard';
import AlertBanner from './AlertBanner';
import AdvicePanel from './AdvicePanel';

interface SoilDashboardProps {
  soilData: SoilHealthResult;
  analysis: AnalysisResult;
  lang: Language;
  onChangeLocation: () => void;
}

type TimelineMetric = 'pH' | 'moisture' | 'nitrogen' | 'phosphorus' | 'potassium' | 'temperature';

const metricColors: Record<TimelineMetric, string> = {
  pH: '#8b5cf6',
  moisture: '#3b82f6',
  nitrogen: '#16a34a',
  phosphorus: '#f59e0b',
  potassium: '#ef4444',
  temperature: '#06b6d4',
};

const metricRanges: Record<TimelineMetric, [number, number]> = {
  pH: [5.5, 7.5],
  moisture: [35, 65],
  nitrogen: [200, 320],
  phosphorus: [30, 55],
  potassium: [140, 230],
  temperature: [20, 30],
};

const gaugeRanges: Record<string, { min: number; max: number; optimalMin: number; optimalMax: number; unit: string }> = {
  pH: { min: 3, max: 10, optimalMin: 5.5, optimalMax: 7.5, unit: 'pH' },
  moisture: { min: 0, max: 100, optimalMin: 35, optimalMax: 65, unit: '%' },
  nitrogen: { min: 0, max: 500, optimalMin: 200, optimalMax: 320, unit: 'kg/ha' },
  phosphorus: { min: 0, max: 100, optimalMin: 30, optimalMax: 55, unit: 'kg/ha' },
  potassium: { min: 0, max: 400, optimalMin: 140, optimalMax: 230, unit: 'kg/ha' },
};

export default function SoilDashboard({ soilData, analysis, lang, onChangeLocation }: SoilDashboardProps) {
  const t = translations[lang];
  const [selectedMetric, setSelectedMetric] = useState<TimelineMetric>('moisture');
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  const reading = soilData.reading;
  const summary = lang === 'hi' ? analysis.summaryHi : analysis.summary;

  const activeAlerts = analysis.alerts.filter((a) => !dismissedAlerts.has(a.id));

  const freshnessConfig = {
    live: { color: 'text-emerald-400', bg: 'bg-emerald-400', label: t.dataFresh },
    recent: { color: 'text-amber-400', bg: 'bg-amber-400', label: t.dataRecent },
    stale: { color: 'text-zinc-500', bg: 'bg-zinc-500', label: t.dataStale },
  };
  const freshness = freshnessConfig[soilData.dataFreshness];

  const timelineMetrics: { key: TimelineMetric; label: string }[] = [
    { key: 'pH', label: t.pH },
    { key: 'moisture', label: t.moisture },
    { key: 'nitrogen', label: t.nitrogen },
    { key: 'phosphorus', label: t.phosphorus },
    { key: 'potassium', label: t.potassium },
    { key: 'temperature', label: t.temperature },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in">
      {/* Top bar — data freshness + change location */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          {/* Data freshness indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
            <div className={`w-2 h-2 rounded-full ${freshness.bg} ${soilData.dataFreshness === 'live' ? 'animate-pulse' : ''}`} />
            <span className={`text-xs font-medium ${freshness.color}`}>{freshness.label}</span>
          </div>

          {/* Regional average badge */}
          {soilData.isRegionalAverage && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <span className="text-xs font-medium text-amber-400">📊 {t.regionalAverage}</span>
            </div>
          )}

          {/* Sensor distance */}
          {!soilData.isRegionalAverage && soilData.sensorDistance >= 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
              <span className="text-xs text-zinc-400">
                📡 {soilData.nearestSensorId} — {soilData.sensorDistance} {t.kmAway}
              </span>
            </div>
          )}
        </div>

        <button
          id="change-location-btn"
          onClick={onChangeLocation}
          className="px-4 py-2 rounded-xl bg-zinc-800/60 border border-zinc-700/40
            text-sm text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/30
            transition-all duration-200 flex items-center gap-2"
        >
          📍 {t.changeLocation}
        </button>
      </div>

      {/* No sensor warning */}
      {soilData.isRegionalAverage && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
          <span className="text-2xl">📊</span>
          <div>
            <h3 className="font-bold text-amber-300 text-sm">{t.noSensorTitle}</h3>
            <p className="text-xs text-amber-200/70 mt-1">{t.noSensorMsg}</p>
          </div>
        </div>
      )}

      {/* Main grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Health Score + Summary */}
        <div className="lg:col-span-4 space-y-6">
          {/* Health Score Card */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/60 rounded-2xl p-6 text-center">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
              {t.healthScore}
            </h2>
            <HealthScoreRing score={analysis.healthScore} grade={analysis.healthGrade} lang={lang} />
            <p className="text-sm text-zinc-400 mt-4 leading-relaxed">{summary}</p>
          </div>

          {/* Alerts */}
          {activeAlerts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <span>🔔</span> {t.alerts} ({activeAlerts.length})
              </h3>
              {activeAlerts.map((alert) => (
                <AlertBanner
                  key={alert.id}
                  alert={alert}
                  lang={lang}
                  onDismiss={(id) => setDismissedAlerts((prev) => new Set(prev).add(id))}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right column: Gauges + Timeline + Crops + Advice */}
        <div className="lg:col-span-8 space-y-6">
          {/* Gauge Charts Grid */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/60 rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-6">
              {t.soilReadings}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
              <GaugeChart
                value={reading.pH} label={t.pH}
                {...gaugeRanges.pH}
                size="sm"
              />
              <GaugeChart
                value={reading.moisture} label={t.moisture}
                {...gaugeRanges.moisture}
                size="sm"
              />
              <GaugeChart
                value={reading.nitrogen} label={t.nitrogen}
                {...gaugeRanges.nitrogen}
                size="sm"
              />
              <GaugeChart
                value={reading.phosphorus} label={t.phosphorus}
                {...gaugeRanges.phosphorus}
                size="sm"
              />
              <GaugeChart
                value={reading.potassium} label={t.potassium}
                {...gaugeRanges.potassium}
                size="sm"
              />
            </div>
          </div>

          {/* 24h Timeline */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/60 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
                📈 {t.timeline24h}
              </h2>
              {/* Metric selector pills */}
              <div className="flex flex-wrap gap-1.5">
                {timelineMetrics.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setSelectedMetric(m.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all duration-200
                      ${selectedMetric === m.key
                        ? 'text-white shadow-sm'
                        : 'bg-zinc-800/40 text-zinc-500 hover:text-zinc-300'
                      }`}
                    style={
                      selectedMetric === m.key
                        ? { background: metricColors[m.key] + '30', color: metricColors[m.key] }
                        : undefined
                    }
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <TimelineChart
              readings={soilData.readings24h}
              metric={selectedMetric}
              optimalRange={metricRanges[selectedMetric]}
              color={metricColors[selectedMetric]}
              label={timelineMetrics.find((m) => m.key === selectedMetric)?.label || ''}
              unit={gaugeRanges[selectedMetric]?.unit || '°C'}
            />
          </div>

          {/* Crop Recommendations */}
          <div>
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <span>🌱</span> {t.cropRecommendations}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {analysis.crops.map((crop, i) => (
                <CropCard key={crop.crop.name} recommendation={crop} rank={i + 1} lang={lang} />
              ))}
            </div>
          </div>

          {/* Advice Panel */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/60 rounded-2xl p-6">
            <AdvicePanel advice={analysis.advice} lang={lang} />
          </div>
        </div>
      </div>
    </div>
  );
}
