import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { BarChart3, Scale, Info } from 'lucide-react';

function ScoreTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="border-[1.5px] border-[#0A0A0A] bg-white px-3.5 py-2.5 shadow-brutalSm">
      <p className="mb-1 inline-block bg-[#FAFF38] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
        {row?.metric}
      </p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="font-mono text-[11px] text-[#0A0A0A] tabular-nums">
          {entry.name}:{' '}
          <strong>
            {typeof entry.value === 'number' ? `${entry.value.toFixed(2)}%` : 'N/A'}
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function ClassificationCharts({ spamMetrics }) {
  const perfData = [
    {
      metric: 'Precision',
      spam: spamMetrics.precision * 100,
    },
    {
      metric: 'Recall',
      spam: spamMetrics.recall * 100,
    },
    {
      metric: 'F1-Score',
      spam: spamMetrics.f1 * 100,
    },
  ];

  const prData = [
    {
      metric: 'Spam Precision',
      score: spamMetrics.precision * 100,
      color: '#0D9B5E',
      desc: 'Of flagged spam messages, how many were truly spam.',
    },
    {
      metric: 'Spam Recall',
      score: spamMetrics.recall * 100,
      color: '#E61E32',
      desc: 'Of actual spam messages, how many were caught.',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Classification Performance Bar Chart */}
      <section className="saas-card flex flex-col p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b-[1.5px] border-[#0A0A0A] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFF38]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
                Spam Classification Metrics
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
                Verified test-split scores for Complement Naive Bayes
              </p>
            </div>
          </div>
        </div>

        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={perfData}
              margin={{ top: 12, right: 16, left: -10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E0E0DC" vertical={false} />
              <XAxis
                dataKey="metric"
                tick={{ fill: '#0A0A0A', fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 700 }}
                axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
                tickLine={false}
                dy={6}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#0A0A0A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
                tickLine={false}
              />
              <Tooltip content={<ScoreTooltip />} />
              <Legend
                wrapperStyle={{
                  fontSize: '11px',
                  fontFamily: 'JetBrains Mono',
                  textTransform: 'uppercase',
                  paddingTop: '10px',
                }}
                iconType="square"
                iconSize={9}
              />
              <Bar
                dataKey="spam"
                name="Spam Class (%)"
                fill="#E61E32"
                stroke="#0A0A0A"
                strokeWidth={1.5}
                maxBarSize={64}
                animationDuration={550}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 flex items-start gap-2 border border-[#0A0A0A] bg-[#FAF9F6] px-3 py-2 font-mono text-[10px] text-ink-secondary">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0A0A0A]" />
          <span>
            Ham-class Precision, Recall, and F1 are omitted because only Spam-class
            evaluation metrics are verified in project records.
          </span>
        </div>
      </section>

      {/* Precision vs Recall Trade-off */}
      <section className="saas-card flex flex-col p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b-[1.5px] border-[#0A0A0A] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
                Precision vs Recall
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
                Balancing false alarms against missed spam threats
              </p>
            </div>
          </div>
          <span className="acid-tag">
            {((spamMetrics.precision - spamMetrics.recall) * 100).toFixed(1)}pp gap
          </span>
        </div>

        <div className="h-[190px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={prData}
              layout="vertical"
              margin={{ top: 8, right: 24, left: 10, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E0E0DC" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#0A0A0A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="metric"
                width={105}
                tick={{ fill: '#0A0A0A', fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 700 }}
                axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
                tickLine={false}
              />
              <Tooltip content={<ScoreTooltip />} />
              <Bar
                dataKey="score"
                name="Score"
                stroke="#0A0A0A"
                strokeWidth={1.5}
                barSize={30}
                animationDuration={550}
              >
                {prData.map((entry) => (
                  <Cell key={entry.metric} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="border-[1.5px] border-[#0A0A0A] bg-[#E7F9F0] p-3">
            <p className="font-mono text-[10px] font-bold uppercase text-[#086D42]">
              Precision (97.0%)
            </p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#0A0A0A]">
              Minimizes <strong>False Positives</strong> so OTPs &amp; real personal texts are rarely blocked.
            </p>
          </div>
          <div className="border-[1.5px] border-[#0A0A0A] bg-[#FFF0F1] p-3">
            <p className="font-mono text-[10px] font-bold uppercase text-[#B31222]">
              Recall (93.0%)
            </p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#0A0A0A]">
              Minimizes <strong>False Negatives</strong> so phishing &amp; prize scams rarely slip through.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
