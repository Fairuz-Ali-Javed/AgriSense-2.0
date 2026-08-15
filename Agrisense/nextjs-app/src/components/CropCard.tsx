'use client';

// ============================================================
// CropCard — Crop Recommendation Card
// ============================================================

import { CropRecommendation, Language } from '@/lib/types';
import { translations } from '@/lib/i18n';

interface CropCardProps {
  recommendation: CropRecommendation;
  rank: number;
  lang: Language;
}

function getMatchColor(match: 'ideal' | 'acceptable' | 'poor'): string {
  if (match === 'ideal') return 'text-emerald-400';
  if (match === 'acceptable') return 'text-amber-400';
  return 'text-red-400';
}

function getMatchDot(match: 'ideal' | 'acceptable' | 'poor'): string {
  if (match === 'ideal') return 'bg-emerald-400';
  if (match === 'acceptable') return 'bg-amber-400';
  return 'bg-red-400';
}

function getMatchLabel(match: 'ideal' | 'acceptable' | 'poor', lang: Language): string {
  const t = translations[lang];
  if (match === 'ideal') return t.ideal;
  if (match === 'acceptable') return t.acceptable;
  return t.matchPoor;
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'from-emerald-500 to-emerald-600';
  if (score >= 60) return 'from-amber-500 to-amber-600';
  return 'from-red-500 to-red-600';
}

export default function CropCard({ recommendation, rank, lang }: CropCardProps) {
  const { crop, suitabilityScore, matchDetails } = recommendation;
  const t = translations[lang];
  const cropName = lang === 'hi' ? crop.nameHi : crop.name;
  const seasonText = lang === 'hi' ? crop.seasonHi : crop.season;

  const metrics = [
    { key: 'ph', label: 'pH', match: matchDetails.ph },
    { key: 'moisture', label: lang === 'hi' ? 'नमी' : 'Moisture', match: matchDetails.moisture },
    { key: 'nitrogen', label: 'N', match: matchDetails.nitrogen },
    { key: 'phosphorus', label: 'P', match: matchDetails.phosphorus },
    { key: 'potassium', label: 'K', match: matchDetails.potassium },
  ];

  return (
    <div
      id={`crop-card-${rank}`}
      className="group relative bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/60 rounded-2xl p-5 
        hover:border-emerald-500/30 hover:bg-zinc-900/80 transition-all duration-300
        hover:shadow-lg hover:shadow-emerald-500/5"
    >
      {/* Rank badge */}
      <div className="absolute -top-3 -left-2 w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 
        rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-emerald-500/20">
        {rank}
      </div>

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{crop.icon}</span>
          <div>
            <h3 className="text-lg font-bold text-zinc-100">{cropName}</h3>
            <p className="text-xs text-zinc-500">
              {t.season}: {seasonText}
            </p>
          </div>
        </div>
        {/* Score badge */}
        <div className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${getScoreColor(suitabilityScore)} 
          text-white font-bold text-sm shadow-lg`}>
          {suitabilityScore}%
        </div>
      </div>

      {/* Suitability label */}
      <p className="text-xs text-zinc-400 mb-3 uppercase tracking-wider font-medium">
        {t.suitability}
      </p>

      {/* Metric match indicators */}
      <div className="flex flex-wrap gap-2">
        {metrics.map((m) => (
          <div
            key={m.key}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800/60 border border-zinc-700/40"
          >
            <div className={`w-2 h-2 rounded-full ${getMatchDot(m.match)}`} />
            <span className="text-xs text-zinc-400">{m.label}</span>
            <span className={`text-xs font-medium ${getMatchColor(m.match)}`}>
              {getMatchLabel(m.match, lang)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
