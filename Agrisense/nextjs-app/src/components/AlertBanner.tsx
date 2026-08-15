'use client';

// ============================================================
// AlertBanner — Soil Health Alert with severity levels
// ============================================================

import { SoilAlert, Language } from '@/lib/types';

interface AlertBannerProps {
  alert: SoilAlert;
  lang: Language;
  onDismiss?: (id: string) => void;
}

const severityConfig = {
  critical: {
    bg: 'bg-red-500/10 border-red-500/30',
    icon: '🚨',
    iconBg: 'bg-red-500/20',
    textColor: 'text-red-300',
    badgeColor: 'bg-red-500 text-white',
    badgeText: { en: 'CRITICAL', hi: 'गंभीर' },
  },
  warning: {
    bg: 'bg-amber-500/10 border-amber-500/30',
    icon: '⚠️',
    iconBg: 'bg-amber-500/20',
    textColor: 'text-amber-300',
    badgeColor: 'bg-amber-500 text-black',
    badgeText: { en: 'WARNING', hi: 'चेतावनी' },
  },
  info: {
    bg: 'bg-sky-500/10 border-sky-500/30',
    icon: 'ℹ️',
    iconBg: 'bg-sky-500/20',
    textColor: 'text-sky-300',
    badgeColor: 'bg-sky-500 text-white',
    badgeText: { en: 'INFO', hi: 'जानकारी' },
  },
};

export default function AlertBanner({ alert, lang, onDismiss }: AlertBannerProps) {
  const config = severityConfig[alert.severity];
  const title = lang === 'hi' ? alert.titleHi : alert.title;
  const message = lang === 'hi' ? alert.messageHi : alert.message;

  return (
    <div
      id={`alert-${alert.id}`}
      className={`relative flex items-start gap-4 p-4 rounded-2xl border ${config.bg} 
        backdrop-blur-sm transition-all duration-300 animate-slide-in`}
    >
      {/* Icon */}
      <div className={`flex-shrink-0 w-10 h-10 rounded-xl ${config.iconBg} flex items-center justify-center text-lg`}>
        {config.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${config.badgeColor}`}>
            {config.badgeText[lang]}
          </span>
          <span className="text-[10px] text-zinc-500 uppercase tracking-wider">{alert.metric}</span>
        </div>
        <h4 className={`font-bold text-sm ${config.textColor} mb-0.5`}>{title}</h4>
        <p className="text-xs text-zinc-400 leading-relaxed">{message}</p>
        {/* Value bar */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs text-zinc-500">
            {alert.currentValue} {alert.unit}
          </span>
          <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${Math.min(100, Math.max(5, ((alert.currentValue - alert.idealRange[0]) / (alert.idealRange[1] - alert.idealRange[0])) * 100))}%`,
                background: alert.severity === 'critical'
                  ? 'linear-gradient(90deg, #ef4444, #f87171)'
                  : alert.severity === 'warning'
                  ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                  : 'linear-gradient(90deg, #0ea5e9, #38bdf8)',
              }}
            />
          </div>
          <span className="text-xs text-zinc-500">
            {alert.idealRange[0]}–{alert.idealRange[1]} {alert.unit}
          </span>
        </div>
      </div>

      {/* Dismiss button */}
      {onDismiss && (
        <button
          onClick={() => onDismiss(alert.id)}
          className="flex-shrink-0 w-6 h-6 rounded-lg bg-zinc-800/60 hover:bg-zinc-700/60
            flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors"
          aria-label="Dismiss alert"
        >
          ×
        </button>
      )}
    </div>
  );
}
