'use client';

// ============================================================
// AdvicePanel — Actionable Soil Improvement Recommendations
// ============================================================

import { AdviceItem, Language } from '@/lib/types';
import { translations } from '@/lib/i18n';

interface AdvicePanelProps {
  advice: AdviceItem[];
  lang: Language;
}

const priorityConfig = {
  high: {
    border: 'border-red-500/30',
    bg: 'bg-red-500/5',
    badge: 'bg-red-500/20 text-red-300',
    label: { en: 'HIGH', hi: 'उच्च' },
  },
  medium: {
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/5',
    badge: 'bg-amber-500/20 text-amber-300',
    label: { en: 'MEDIUM', hi: 'मध्यम' },
  },
  low: {
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/5',
    badge: 'bg-emerald-500/20 text-emerald-300',
    label: { en: 'LOW', hi: 'कम' },
  },
};

const categoryIcons: Record<string, string> = {
  fertilizer: '🧪',
  irrigation: '💧',
  soil_amendment: '⚗️',
  general: '📋',
};

export default function AdvicePanel({ advice, lang }: AdvicePanelProps) {
  const t = translations[lang];

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
        <span className="text-xl">📋</span>
        {t.advice}
      </h3>

      <div className="space-y-3">
        {advice.map((item) => {
          const config = priorityConfig[item.priority];
          const title = lang === 'hi' ? item.titleHi : item.title;
          const desc = lang === 'hi' ? item.descriptionHi : item.description;

          return (
            <div
              key={item.id}
              id={`advice-${item.id}`}
              className={`p-4 rounded-2xl border ${config.border} ${config.bg} backdrop-blur-sm
                transition-all duration-300 hover:scale-[1.01]`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0 mt-0.5">
                  {item.icon || categoryIcons[item.category] || '📋'}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h4 className="font-bold text-sm text-zinc-200">{title}</h4>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${config.badge}`}>
                      {config.label[lang]}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{desc}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
