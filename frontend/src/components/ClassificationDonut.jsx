import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import EmptyState from './EmptyState.jsx';

const COLORS = {
  spam: '#E61E32',
  ham: '#0D9B5E',
};

function DonutTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="border-[1.5px] border-[#0A0A0A] bg-white px-3.5 py-2.5 shadow-brutalSm">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5" style={{ backgroundColor: item.color }} />
        <span className="font-mono text-[11px] font-bold uppercase text-[#0A0A0A]">
          {item.name}
        </span>
      </div>
      <div className="mt-1 font-mono text-[11px] text-ink-secondary tabular-nums">
        <span className="font-bold text-[#0A0A0A]">{item.value.toLocaleString()}</span>{' '}
        messages ({item.percentage.toFixed(1)}%)
      </div>
    </div>
  );
}

export default function ClassificationDonut({
  spamCount = 0,
  hamCount = 0,
  height = 240,
  emptyAction = null,
}) {
  const total = spamCount + hamCount;

  if (total === 0) {
    return (
      <EmptyState
        icon={PieIcon}
        title="No classification data"
        description="Analyze messages to display real Spam vs Ham distribution."
        action={emptyAction}
        compact
      />
    );
  }

  const data = [
    {
      key: 'spam',
      name: 'SPAM',
      value: spamCount,
      percentage: (spamCount / total) * 100,
      color: COLORS.spam,
    },
    {
      key: 'ham',
      name: 'HAM',
      value: hamCount,
      percentage: (hamCount / total) * 100,
      color: COLORS.ham,
    },
  ].filter((d) => d.value > 0);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="86%"
              paddingAngle={data.length > 1 ? 2 : 0}
              dataKey="value"
              stroke="#0A0A0A"
              strokeWidth={1.5}
              animationDuration={450}
              label={({ percentage }) =>
                percentage >= 6 ? `${percentage.toFixed(0)}%` : ''
              }
              labelLine={false}
            >
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-editorial text-4xl font-extrabold text-[#0A0A0A] tabular-nums">
            {total.toLocaleString()}
          </span>
          <span className="bg-[#FAFF38] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]">
            {total === 1 ? 'SCAN' : 'SCANS'}
          </span>
        </div>
      </div>

      <div className="mt-4 grid w-full grid-cols-2 gap-2.5">
        {[
          { label: 'Spam', count: spamCount, color: COLORS.spam },
          { label: 'Ham', count: hamCount, color: COLORS.ham },
        ].map((item) => {
          const pct = (item.count / total) * 100;
          return (
            <div
              key={item.label}
              className="flex items-center justify-between border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] px-3 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 border border-[#0A0A0A]"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
                  {item.label}
                </span>
              </div>
              <div className="ml-2 shrink-0 font-mono text-[11px] tabular-nums">
                <span className="font-bold text-[#0A0A0A]">{item.count}</span>
                <span className="ml-1 text-ink-muted">{pct.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
