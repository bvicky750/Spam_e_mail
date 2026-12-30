import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import EmptyState from './EmptyState.jsx';

function TrendTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="border-[1.5px] border-[#0A0A0A] bg-white px-3.5 py-2.5 shadow-brutalSm">
      <p className="mb-1.5 inline-block bg-[#FAFF38] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
        {row?.fullLabel || row?.label}
      </p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <span className="h-2 w-2" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="font-bold text-[#0A0A0A] tabular-nums">
              {Number(entry.value).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ScanningTrendChart({
  data = [],
  height = 280,
  emptyAction = null,
}) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No scanning trends yet"
        description="Daily total, spam, and legitimate message counts will appear here as you scan messages."
        action={emptyAction}
        compact
      />
    );
  }

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E0E0DC" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#0A0A0A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
            tickLine={false}
            dy={6}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#0A0A0A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
            tickLine={false}
          />
          <Tooltip content={<TrendTooltip />} />
          <Legend
            wrapperStyle={{
              fontSize: '11px',
              paddingTop: '12px',
              fontFamily: 'JetBrains Mono',
              textTransform: 'uppercase',
            }}
            iconType="square"
            iconSize={9}
          />
          <Line
            type="linear"
            dataKey="total"
            name="Total"
            stroke="#0A0A0A"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: '#FAFF38', stroke: '#0A0A0A', strokeWidth: 1.5 }}
            activeDot={{ r: 5.5, fill: '#FAFF38', stroke: '#0A0A0A', strokeWidth: 2 }}
            animationDuration={450}
          />
          <Line
            type="linear"
            dataKey="spam"
            name="Spam"
            stroke="#E61E32"
            strokeWidth={2.2}
            dot={{ r: 3, fill: '#E61E32', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#E61E32', stroke: '#0A0A0A', strokeWidth: 1.5 }}
            animationDuration={500}
          />
          <Line
            type="linear"
            dataKey="ham"
            name="Ham"
            stroke="#0D9B5E"
            strokeWidth={2.2}
            dot={{ r: 3, fill: '#0D9B5E', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#0D9B5E', stroke: '#0A0A0A', strokeWidth: 1.5 }}
            animationDuration={550}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
