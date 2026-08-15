'use client';

// ============================================================
// GaugeChart — Circular Gauge for Soil Readings
// Uses Recharts PieChart for donut-style gauge
// ============================================================

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface GaugeChartProps {
  value: number;
  min: number;
  max: number;
  optimalMin: number;
  optimalMax: number;
  unit: string;
  label: string;
  size?: 'sm' | 'md' | 'lg';
}

function getGaugeColor(value: number, optMin: number, optMax: number): string {
  if (value >= optMin && value <= optMax) return '#16a34a'; // green
  const range = optMax - optMin;
  const overshoot = value < optMin ? optMin - value : value - optMax;
  const ratio = overshoot / (range * 0.5);
  if (ratio <= 0.5) return '#f59e0b'; // amber
  return '#ef4444'; // red
}

export default function GaugeChart({
  value,
  min,
  max,
  optimalMin,
  optimalMax,
  unit,
  label,
  size = 'md',
}: GaugeChartProps) {
  const percent = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const color = getGaugeColor(value, optimalMin, optimalMax);

  const data = [
    { value: percent },
    { value: 100 - percent },
  ];

  const optMinPct = ((optimalMin - min) / (max - min)) * 100;
  const optMaxPct = ((optimalMax - min) / (max - min)) * 100;

  const sizeMap = { sm: 100, md: 140, lg: 180 };
  const sz = sizeMap[size];
  const innerR = size === 'sm' ? '70%' : '68%';

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: sz, height: sz * 0.6 }}>
        <ResponsiveContainer width="100%" height={sz}>
          <PieChart>
            {/* Optimal range background arc */}
            <Pie
              data={[
                { value: optMinPct },
                { value: optMaxPct - optMinPct },
                { value: 100 - optMaxPct },
              ]}
              cx="50%"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius={innerR}
              outerRadius="82%"
              dataKey="value"
              stroke="none"
              isAnimationActive={false}
            >
              <Cell fill="transparent" />
              <Cell fill="rgba(22, 163, 74, 0.15)" />
              <Cell fill="transparent" />
            </Pie>
            {/* Value arc */}
            <Pie
              data={data}
              cx="50%"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius={innerR}
              outerRadius="95%"
              dataKey="value"
              stroke="none"
              isAnimationActive={true}
              animationDuration={1200}
              animationBegin={200}
            >
              <Cell fill={color} />
              <Cell fill="rgba(255,255,255,0.08)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Center text overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span
            className="font-bold tabular-nums"
            style={{ color, fontSize: size === 'sm' ? '1.1rem' : size === 'md' ? '1.4rem' : '1.8rem' }}
          >
            {value}
          </span>
          <span className="text-xs text-zinc-400">{unit}</span>
        </div>
      </div>
      <span className="text-sm font-semibold text-zinc-300 text-center leading-tight mt-1">
        {label}
      </span>
      {/* Optimal range indicator */}
      <span className="text-[10px] text-zinc-500">
        Optimal: {optimalMin}–{optimalMax} {unit}
      </span>
    </div>
  );
}
