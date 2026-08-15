'use client';

// ============================================================
// TimelineChart — 24h Line Chart for Sensor Readings
// ============================================================

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { SensorReading } from '@/lib/types';

interface TimelineChartProps {
  readings: SensorReading[];
  metric: 'pH' | 'moisture' | 'nitrogen' | 'phosphorus' | 'potassium' | 'temperature';
  optimalRange: [number, number];
  color?: string;
  label: string;
  unit: string;
}

export default function TimelineChart({
  readings,
  metric,
  optimalRange,
  color = '#16a34a',
  label,
  unit,
}: TimelineChartProps) {
  const data = readings.map((r) => ({
    time: new Date(r.timestamp).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
    value: r[metric],
  }));

  const values = data.map((d) => d.value);
  const dataMin = Math.min(...values, optimalRange[0]);
  const dataMax = Math.max(...values, optimalRange[1]);
  const padding = (dataMax - dataMin) * 0.15;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-zinc-300">{label}</h4>
        <span className="text-xs text-zinc-500">
          Optimal: {optimalRange[0]}–{optimalRange[1]} {unit}
        </span>
      </div>
      <div className="h-48 sm:h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
            <defs>
              <linearGradient id={`gradient-${metric}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#71717a', fontSize: 10 }}
              interval={Math.floor(data.length / 6)}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <YAxis
              domain={[Math.floor(dataMin - padding), Math.ceil(dataMax + padding)]}
              tick={{ fill: '#71717a', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: 'rgba(24, 24, 27, 0.95)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#e4e4e7',
                fontSize: '12px',
                backdropFilter: 'blur(12px)',
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={((val: any) => [`${val} ${unit}`, label]) as any}
            />
            <ReferenceLine
              y={optimalRange[0]}
              stroke="#16a34a"
              strokeDasharray="4 4"
              strokeOpacity={0.4}
            />
            <ReferenceLine
              y={optimalRange[1]}
              stroke="#16a34a"
              strokeDasharray="4 4"
              strokeOpacity={0.4}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: color, stroke: '#fff', strokeWidth: 2 }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
