import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { Database, AlertTriangle } from 'lucide-react';

function DatasetTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="border-[1.5px] border-[#0A0A0A] bg-white px-3.5 py-2.5 shadow-brutalSm">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 border border-[#0A0A0A]" style={{ backgroundColor: item.color }} />
        <span className="font-mono text-[11px] font-bold uppercase text-[#0A0A0A]">
          {item.name}
        </span>
      </div>
      <p className="mt-1 font-mono text-[11px] text-ink-secondary tabular-nums">
        <strong className="text-[#0A0A0A]">{item.value.toLocaleString()}</strong> messages (
        {item.pct.toFixed(1)}%)
      </p>
    </div>
  );
}

export default function DatasetDistributionCard({ dataset }) {
  const data = [
    {
      name: 'Ham (Legitimate)',
      value: dataset.ham,
      pct: dataset.hamPct,
      color: '#0D9B5E',
    },
    {
      name: 'Spam',
      value: dataset.spam,
      pct: dataset.spamPct,
      color: '#E61E32',
    },
  ];

  return (
    <section className="saas-card flex flex-col p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b-[1.5px] border-[#0A0A0A] pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A]">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A] sm:text-3xl">
              Dataset Distribution
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
              {dataset.name} ({dataset.total.toLocaleString()} SMS messages)
            </p>
          </div>
        </div>
      </div>

      {/* Donut Chart */}
      <div className="relative h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="86%"
              paddingAngle={2}
              dataKey="value"
              stroke="#0A0A0A"
              strokeWidth={1.5}
              animationDuration={500}
              label={({ pct }) => `${pct.toFixed(1)}%`}
              labelLine={false}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DatasetTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-editorial text-4xl font-extrabold text-[#0A0A0A] tabular-nums">
            {dataset.total.toLocaleString()}
          </span>
          <span className="bg-[#FAFF38] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]">
            TOTAL SMS
          </span>
        </div>
      </div>

      {/* Horizontal Class Imbalance Proportional Bar */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold uppercase">
          <span className="text-[#086D42]">
            Ham: {dataset.ham.toLocaleString()} ({dataset.hamPct.toFixed(1)}%)
          </span>
          <span className="text-[#B31222]">
            Spam: {dataset.spam.toLocaleString()} ({dataset.spamPct.toFixed(1)}%)
          </span>
        </div>
        <div className="flex h-4 w-full overflow-hidden border-[1.5px] border-[#0A0A0A]">
          <div
            className="h-full bg-[#0D9B5E] transition-all duration-500"
            style={{ width: `${dataset.hamPct}%` }}
            title={`Ham: ${dataset.ham.toLocaleString()} (${dataset.hamPct.toFixed(1)}%)`}
          />
          <div
            className="h-full border-l-[1.5px] border-[#0A0A0A] bg-[#E61E32] transition-all duration-500"
            style={{ width: `${dataset.spamPct}%` }}
            title={`Spam: ${dataset.spam.toLocaleString()} (${dataset.spamPct.toFixed(1)}%)`}
          />
        </div>
      </div>

      {/* Why Class Imbalance Matters */}
      <div className="mt-4 flex items-start gap-2.5 border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-3.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#0A0A0A]" />
        <p className="font-mono text-[11px] leading-relaxed text-ink-secondary">
          <strong className="uppercase text-[#0A0A0A]">Why imbalance matters:</strong>{' '}
          With ~86.6% legitimate messages, a naive classifier predicting &ldquo;Ham&rdquo;
          for every SMS would still look ~86.6% accurate while catching 0% of spam. That is
          why spam <strong>Precision, Recall, and F1-score</strong> are critical.
        </p>
      </div>
    </section>
  );
}
