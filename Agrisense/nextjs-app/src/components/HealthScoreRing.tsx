'use client';

// ============================================================
// HealthScoreRing — Large circular health score display
// ============================================================

interface HealthScoreRingProps {
  score: number;
  grade: string;
  gradeHi?: string;
  lang?: 'en' | 'hi';
}

function getScoreGradient(score: number): [string, string] {
  if (score >= 85) return ['#16a34a', '#059669'];
  if (score >= 70) return ['#22c55e', '#16a34a'];
  if (score >= 50) return ['#f59e0b', '#d97706'];
  if (score >= 30) return ['#ef4444', '#f59e0b'];
  return ['#dc2626', '#ef4444'];
}

const gradeHiMap: Record<string, string> = {
  Excellent: 'उत्कृष्ट',
  Good: 'अच्छा',
  Fair: 'ठीक',
  Poor: 'खराब',
  Critical: 'गंभीर',
};

export default function HealthScoreRing({ score, grade, lang = 'en' }: HealthScoreRingProps) {
  const [c1, c2] = getScoreGradient(score);
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  const gradientId = `score-gradient-${score}`;
  const gradeText = lang === 'hi' ? (gradeHiMap[grade] || grade) : grade;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-40 h-40 sm:w-48 sm:h-48">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={c1} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          {/* Background ring */}
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="8"
          />
          {/* Score ring */}
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-[2000ms] ease-out"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl sm:text-5xl font-bold text-white tabular-nums">{score}</span>
          <span className="text-xs text-zinc-400 mt-1">/100</span>
        </div>
      </div>
      <div className="text-center">
        <span
          className="text-lg font-bold px-4 py-1.5 rounded-xl"
          style={{
            background: `linear-gradient(135deg, ${c1}20, ${c2}20)`,
            color: c1,
          }}
        >
          {gradeText}
        </span>
      </div>
    </div>
  );
}
