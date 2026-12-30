import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ShieldAlert,
  ShieldCheck,
  Percent,
  ArrowRight,
  ScanSearch,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import StatCard from '../components/StatCard.jsx';
import AnalyticsChart from '../components/AnalyticsChart.jsx';
import ClassificationDonut from '../components/ClassificationDonut.jsx';
import ScanningTrendChart from '../components/ScanningTrendChart.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { buildDailySeries, formatRelativeTime } from '../utils/analytics.js';

export default function OverviewPage() {
  const navigate = useNavigate();
  const { history, stats, setAnalyzerDraft, setActiveResult, apiStatus } = useApp();

  const recentActivity = useMemo(() => history.slice(0, 5), [history]);
  const latestSpam = useMemo(
    () => history.filter((item) => item.prediction === 'spam').slice(0, 4),
    [history],
  );
  const dailySeries = useMemo(() => buildDailySeries(history, '7d'), [history]);
  const trends = stats.trends;

  const openEntryInAnalyzer = (entry) => {
    setAnalyzerDraft(entry.message);
    setActiveResult(entry);
    navigate('/analyzer');
  };

  const quickAnalyzeAction = (
    <Link to="/analyzer" className="btn-primary text-[11px]">
      <ScanSearch className="h-3.5 w-3.5" />
      Analyze Message
    </Link>
  );

  return (
    <div className="animate-fade-in-up space-y-8">
      {/* Editorial Dark Hero Banner with Orbital Rings & Stacked Yellow Echo Type */}
      <section className="hero-noise-bg relative overflow-hidden border-[2px] border-[#0A0A0A] px-6 py-10 text-center text-white shadow-brutal sm:px-10 sm:py-14">
        {/* Thin white orbital rings echoing reference hero */}
        <svg
          className="pointer-events-none absolute -left-24 -top-16 h-64 w-96 text-white/60"
          viewBox="0 0 400 220"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="200"
            cy="110"
            rx="178"
            ry="58"
            transform="rotate(-18 200 110)"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
        <svg
          className="pointer-events-none absolute -bottom-20 -right-24 h-64 w-96 text-white/65"
          viewBox="0 0 400 220"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="200"
            cy="110"
            rx="182"
            ry="54"
            transform="rotate(-14 200 110)"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>

        {/* Subtle vertical yellow edge strip like reference social strip */}
        <div
          className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 bg-[#FAFF38] px-1.5 py-3 font-mono text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A] md:flex"
          style={{ writingMode: 'vertical-rl' }}
          aria-hidden="true"
        >
          {apiStatus.state === 'online' ? 'LIVE • ML READY' : 'LOCAL • ML'}
        </div>

        <div className="relative mx-auto flex max-w-2xl flex-col items-center">
          {/* Stacked Echo Headline */}
          <div className="select-none" aria-label="SMS Shield">
            <div className="font-editorial text-5xl font-extrabold leading-[0.82] tracking-tight text-white sm:text-6xl md:text-7xl">
              SMS/SHIELD
            </div>
            <div
              className="font-editorial text-5xl font-extrabold leading-[0.82] tracking-tight text-[#FAFF38] sm:text-6xl md:text-7xl"
              aria-hidden="true"
            >
              SMS/SHIELD
            </div>
            <div
              className="font-editorial text-5xl font-extrabold leading-[0.82] tracking-tight text-[#FAFF38] sm:text-6xl md:text-7xl"
              aria-hidden="true"
            >
              SMS/SHIELD
            </div>
          </div>

          <p className="mt-5 inline-block border border-white/25 bg-[#0A0A0A] px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-white">
            Good morning, welcome to SMS Shield
          </p>
          <p className="mt-2.5 max-w-md font-mono text-xs text-white/75">
            Your intelligent SMS protection and threat monitoring dashboard.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/analyzer" className="btn-acid">
              <ScanSearch className="h-4 w-4" />
              Quick Analyze Message
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/analytics"
              className="inline-flex items-center justify-center gap-2 border-[1.5px] border-white bg-transparent px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-white hover:text-[#0A0A0A]"
            >
              View Analytics
            </Link>
          </div>
        </div>
      </section>

      {/* Section Title echoing MAIN STAGE HIGHLIGHTS */}
      <div className="space-y-4">
        <div>
          <span className="acid-tag">Live Telemetry</span>
          <h2 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-[#0A0A0A] sm:text-5xl">
            Detection<br className="hidden sm:inline" /> Highlights
          </h2>
        </div>

        {/* 4 KPI Stat Cards */}
        <section
          aria-label="Key metrics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Total Scanned"
            value={stats.total}
            subtext={stats.total === 0 ? 'No scans yet' : 'Across saved history'}
            icon={Activity}
            tone="brand"
            trend={
              trends && trends.totalPct !== null
                ? { value: trends.totalPct, label: trends.label }
                : null
            }
          />
          <StatCard
            label="Spam Detected"
            value={stats.spam}
            subtext="Flagged unsolicited SMS"
            icon={ShieldAlert}
            tone="danger"
            trend={
              trends && trends.spamPct !== null
                ? { value: trends.spamPct, label: trends.label, invertColor: true }
                : null
            }
          />
          <StatCard
            label="Legitimate (Ham)"
            value={stats.ham}
            subtext="Verified safe patterns"
            icon={ShieldCheck}
            tone="success"
            trend={
              trends && trends.hamPct !== null
                ? { value: trends.hamPct, label: trends.label }
                : null
            }
          />
          <StatCard
            label="Spam Rate"
            value={stats.spamRate}
            isPercentage
            subtext="Share of total scans"
            icon={Percent}
            tone="secondary"
            progressValue={stats.spamRate}
            trend={
              trends
                ? {
                    value: trends.rateDeltaPts,
                    suffix: 'pp',
                    label: trends.label,
                    invertColor: true,
                  }
                : null
            }
          />
        </section>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <AnalyticsChart
          className="xl:col-span-8"
          title="Daily Scanning Activity"
          subtitle="Last 7 days of real scans recorded in this browser"
          action={
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAFF38]"
            >
              Full Analytics
              <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <ScanningTrendChart
            data={dailySeries}
            height={270}
            emptyAction={quickAnalyzeAction}
          />
        </AnalyticsChart>

        <AnalyticsChart
          className="xl:col-span-4"
          title="Spam vs Ham"
          subtitle="Classification breakdown"
        >
          <ClassificationDonut
            spamCount={stats.spam}
            hamCount={stats.ham}
            height={210}
            emptyAction={quickAnalyzeAction}
          />
        </AnalyticsChart>
      </div>

      {/* Bottom Split: Crisp White Activity + Pitch-Black Spam Band (echoes reference Workshops block) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="saas-card flex flex-col lg:col-span-7">
          <div className="flex items-center justify-between border-b-[1.5px] border-[#0A0A0A] px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
                Recent Activity
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                Latest classified messages
              </p>
            </div>
            {history.length > 0 && (
              <Link
                to="/history"
                className="font-mono text-[11px] font-bold uppercase underline underline-offset-4 hover:bg-[#FAFF38]"
              >
                View All →
              </Link>
            )}
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recent activity"
              description="Run your first SMS scan to see predictions, probability scores, and timestamps here."
              action={quickAnalyzeAction}
              compact
            />
          ) : (
            <ul className="divide-y divide-line">
              {recentActivity.map((item) => {
                const isSpam = item.prediction === 'spam';
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openEntryInAnalyzer(item)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#FAFF38]/25 sm:px-6"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] ${
                            isSpam
                              ? 'bg-[#E61E32] text-white'
                              : 'bg-[#0D9B5E] text-white'
                          }`}
                        >
                          {isSpam ? (
                            <ShieldAlert className="h-4 w-4" />
                          ) : (
                            <ShieldCheck className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs font-medium text-[#0A0A0A]">
                            {item.message}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-ink-secondary">
                            {formatRelativeTime(item.timestamp)}
                            {typeof item.confidence === 'number'
                              ? ` • ${(item.confidence * 100).toFixed(1)}% prob.`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 border border-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          isSpam
                            ? 'bg-[#E61E32] text-white'
                            : 'bg-[#0D9B5E] text-white'
                        }`}
                      >
                        {isSpam ? 'SPAM' : 'HAM'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Pitch-Black Latest Detected Spam Band */}
        <section className="saas-card-dark flex flex-col p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3 border-b border-white/20 pb-4">
            <div>
              <span className="acid-tag">Threat Log</span>
              <h2 className="font-editorial mt-2 text-3xl font-extrabold uppercase text-white">
                Latest Spam<br />Detected
              </h2>
            </div>
            <span className="border border-[#FAFF38] px-2.5 py-1 font-mono text-[11px] font-bold text-[#FAFF38] tabular-nums">
              {stats.spam} TOTAL
            </span>
          </div>

          {latestSpam.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <div className="flex h-11 w-11 items-center justify-center border border-[#FAFF38] text-[#FAFF38]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="font-editorial mt-3 text-xl font-bold uppercase text-white">
                Clear Signal
              </p>
              <p className="mt-1.5 max-w-xs font-mono text-[11px] text-white/65">
                {history.length === 0
                  ? 'Flagged spam messages appear here as you run scans.'
                  : 'Zero spam messages detected in your current scan history.'}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {latestSpam.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openEntryInAnalyzer(item)}
                  className="block w-full border border-white/20 bg-white/5 p-3.5 text-left transition-all hover:border-[#FAFF38] hover:bg-white/10"
                >
                  <p className="line-clamp-2 font-mono text-xs leading-relaxed text-white">
                    {item.message}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between font-mono text-[10px]">
                    <span className="bg-[#E61E32] px-1.5 py-0.5 font-bold uppercase text-white">
                      {typeof item.confidence === 'number'
                        ? `${(item.confidence * 100).toFixed(1)}% prob`
                        : 'SPAM'}
                    </span>
                    <span className="text-[#FAFF38]">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
