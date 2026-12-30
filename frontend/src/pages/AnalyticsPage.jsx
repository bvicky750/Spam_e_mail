import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Calendar, BarChart3, ScanSearch } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import AnalyticsChart from '../components/AnalyticsChart.jsx';
import ClassificationDonut from '../components/ClassificationDonut.jsx';
import ScanningTrendChart from '../components/ScanningTrendChart.jsx';
import EmptyState from '../components/EmptyState.jsx';
import {
  buildDailySeries,
  computeAnalyticsSummary,
  filterHistoryByRange,
} from '../utils/analytics.js';

const DATE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7D' },
  { id: '30d', label: 'Last 30D' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom' },
];

function ChartTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="border-[1.5px] border-[#0A0A0A] bg-white px-3.5 py-2.5 shadow-brutalSm">
      <p className="mb-1 inline-block bg-[#FAFF38] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
        {row?.fullLabel || row?.label || row?.name}
      </p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 font-mono text-[11px]">
          <span className="flex items-center gap-1.5 text-ink-secondary">
            <span
              className="h-2 w-2"
              style={{ backgroundColor: entry.color || entry.payload?.color }}
            />
            {entry.name}
          </span>
          <span className="font-bold text-[#0A0A0A] tabular-nums">
            {Number(entry.value).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const { history } = useApp();
  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const filteredHistory = useMemo(
    () => filterHistoryByRange(history, range, customStart, customEnd),
    [history, range, customStart, customEnd],
  );

  const summary = useMemo(
    () => computeAnalyticsSummary(filteredHistory),
    [filteredHistory],
  );

  const dailySeries = useMemo(
    () => buildDailySeries(filteredHistory, range),
    [filteredHistory, range],
  );

  const breakdownData = useMemo(
    () => [
      { name: 'HAM (SAFE)', count: summary.ham, color: '#0D9B5E' },
      { name: 'SPAM', count: summary.spam, color: '#E61E32' },
    ],
    [summary.ham, summary.spam],
  );

  const hasData = filteredHistory.length > 0;

  return (
    <div className="animate-fade-in-up space-y-7">
      {/* Header & Date Filter Bar */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <span className="acid-tag">Real Data Only</span>
          <h2 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-[#0A0A0A] sm:text-5xl">
            Analytics &amp; Insights
          </h2>
          <p className="mt-1.5 font-mono text-xs text-ink-secondary">
            Understand message classification trends and spam detection activity.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2.5 sm:items-end">
          <div className="inline-flex flex-wrap border-[1.5px] border-[#0A0A0A] bg-white shadow-brutalSm">
            {DATE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setRange(preset.id)}
                className={`px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  range === preset.id
                    ? 'bg-[#0A0A0A] text-[#FAFF38]'
                    : 'text-[#0A0A0A] hover:bg-[#FAFF38]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {range === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 border-[1.5px] border-[#0A0A0A] bg-white px-3 py-2 font-mono text-xs">
              <Calendar className="h-3.5 w-3.5" />
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                aria-label="Custom start date"
                className="border border-[#0A0A0A] bg-[#FAF9F6] px-2 py-1 text-[11px]"
              />
              <span>—</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                aria-label="Custom end date"
                className="border border-[#0A0A0A] bg-[#FAF9F6] px-2 py-1 text-[11px]"
              />
            </div>
          )}
        </div>
      </div>

      {/* F. Electric Yellow "AGENDA"-Style Summary Block with Inset Pitch-Black Card */}
      <section
        aria-label="Analytics summary"
        className="saas-card-acid relative overflow-hidden p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <h3 className="font-editorial text-4xl font-extrabold uppercase text-[#0A0A0A] sm:text-5xl">
              Summary
            </h3>
            <p className="mt-2 font-mono text-xs font-medium text-[#0A0A0A]/80">
              Snapshot of real classifications in your selected timeframe.
            </p>
            {/* Orbital ring graphic echoing reference Agenda circle */}
            <div className="relative mt-5 hidden h-28 w-28 items-center justify-center lg:flex">
              <div className="h-24 w-24 rounded-full border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A]/90" />
              <svg
                className="pointer-events-none absolute h-28 w-40 text-white"
                viewBox="0 0 180 100"
                fill="none"
                aria-hidden="true"
              >
                <ellipse
                  cx="90"
                  cy="50"
                  rx="76"
                  ry="16"
                  transform="rotate(-8 90 50)"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
              <span className="absolute font-editorial text-3xl font-extrabold text-[#FAFF38] tabular-nums">
                {summary.total}
              </span>
            </div>
          </div>

          <div className="border-[2px] border-[#0A0A0A] bg-[#0A0A0A] p-5 text-white shadow-[5px_5px_0px_#FFFFFF] sm:p-6 lg:col-span-8">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="border-b border-white/15 pb-4">
                <dt className="inline-block bg-[#FAFF38] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
                  Total Scanned
                </dt>
                <dd className="font-editorial mt-2 text-4xl font-extrabold text-white tabular-nums">
                  {summary.total.toLocaleString()}
                </dd>
              </div>

              <div className="border-b border-white/15 pb-4">
                <dt className="inline-block bg-[#FAFF38] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0A0A0A]">
                  Most Active Day
                </dt>
                <dd className="font-editorial mt-2 text-2xl font-extrabold uppercase text-white sm:text-3xl">
                  {summary.mostActiveDay
                    ? `${summary.mostActiveDay.label} (${summary.mostActiveDay.count})`
                    : 'Not Enough Data'}
                </dd>
              </div>

              <div>
                <dt className="inline-block bg-[#E61E32] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                  Spam Share
                </dt>
                <dd className="font-editorial mt-2 text-4xl font-extrabold text-[#FAFF38] tabular-nums">
                  {hasData ? `${summary.spamPct.toFixed(1)}%` : '—'}
                </dd>
                <p className="font-mono text-[10px] text-white/65">
                  {summary.spam.toLocaleString()} flagged messages
                </p>
              </div>

              <div>
                <dt className="inline-block bg-[#0D9B5E] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                  Ham Share
                </dt>
                <dd className="font-editorial mt-2 text-4xl font-extrabold text-white tabular-nums">
                  {hasData ? `${summary.hamPct.toFixed(1)}%` : '—'}
                </dd>
                <p className="font-mono text-[10px] text-white/65">
                  {summary.ham.toLocaleString()} legitimate messages
                </p>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {!hasData ? (
        <section className="saas-card">
          <EmptyState
            icon={BarChart3}
            title={
              history.length === 0
                ? 'Analytics populate after scanning'
                : 'No scans in selected range'
            }
            description={
              history.length === 0
                ? 'Zero demonstration values are shown here. Analyze SMS messages with your real model to populate all charts.'
                : 'Switch to All Time or widen your custom date range to inspect stored predictions.'
            }
            action={
              history.length === 0 ? (
                <Link to="/analyzer" className="btn-primary text-[11px]">
                  <ScanSearch className="h-3.5 w-3.5" />
                  Analyze Message
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setRange('all')}
                  className="btn-secondary text-[11px]"
                >
                  Show All Time
                </button>
              )
            }
          />
        </section>
      ) : (
        <>
          {/* A & B */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <AnalyticsChart
              className="xl:col-span-4"
              title="Classification Distribution"
              subtitle="Spam vs Ham proportions"
            >
              <ClassificationDonut
                spamCount={summary.spam}
                hamCount={summary.ham}
                height={230}
              />
            </AnalyticsChart>

            <AnalyticsChart
              className="xl:col-span-8"
              title="Message Scanning Trends"
              subtitle="Daily total, spam, and legitimate message series"
            >
              <ScanningTrendChart data={dailySeries} height={290} />
            </AnalyticsChart>
          </div>

          {/* C & D */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AnalyticsChart
              title="Spam Detection Activity"
              subtitle="Spam messages detected across days"
            >
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dailySeries}
                    margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                  >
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
                    <Tooltip content={<ChartTooltip />} />
                    <Bar
                      dataKey="spam"
                      name="Spam Detected"
                      fill="#E61E32"
                      stroke="#0A0A0A"
                      strokeWidth={1.2}
                      maxBarSize={40}
                      animationDuration={450}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </AnalyticsChart>

            <AnalyticsChart
              title="Scanning Volume"
              subtitle="Overall scanning activity over time"
            >
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={dailySeries}
                    margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="acidVolumeFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FAFF38" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#FAFF38" stopOpacity={0.18} />
                      </linearGradient>
                    </defs>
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
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="linear"
                      dataKey="total"
                      name="Total Volume"
                      stroke="#0A0A0A"
                      strokeWidth={2.5}
                      fill="url(#acidVolumeFill)"
                      animationDuration={500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </AnalyticsChart>
          </div>

          {/* E. Horizontal Breakdown */}
          <AnalyticsChart
            title="Classification Breakdown"
            subtitle="Actual total counts comparing legitimate and spam classifications"
            action={
              summary.avgConfidence !== null ? (
                <span className="acid-tag tabular-nums">
                  Avg Prob: {(summary.avgConfidence * 100).toFixed(1)}% ({summary.scoredCount} scored)
                </span>
              ) : null
            }
          >
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={breakdownData}
                  layout="vertical"
                  margin={{ top: 8, right: 28, left: 20, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E0DC" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#0A0A0A', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fill: '#0A0A0A', fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 700 }}
                    axisLine={{ stroke: '#0A0A0A', strokeWidth: 1.5 }}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    dataKey="count"
                    name="Messages"
                    stroke="#0A0A0A"
                    strokeWidth={1.5}
                    barSize={32}
                    animationDuration={450}
                  >
                    {breakdownData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </AnalyticsChart>
        </>
      )}
    </div>
  );
}
