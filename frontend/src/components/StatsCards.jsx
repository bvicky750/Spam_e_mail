import React from 'react';
import { Activity, ShieldAlert, ShieldCheck, Percent } from 'lucide-react';

export default function StatsCards({ stats }) {
  const rateText = stats.total > 0 ? `${stats.spamRate.toFixed(1)}%` : '0.0%';

  const cards = [
    {
      label: 'Total Messages Scanned',
      value: stats.total.toLocaleString(),
      subtext: stats.total === 0 ? 'Run a scan to begin' : 'Stored locally in session',
      icon: Activity,
      iconClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
      valueClass: 'text-slate-100',
    },
    {
      label: 'Spam Messages Detected',
      value: stats.spam.toLocaleString(),
      subtext: 'Flagged as potential threat',
      icon: ShieldAlert,
      iconClass: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
      valueClass: 'text-rose-300',
    },
    {
      label: 'Legitimate Messages',
      value: stats.ham.toLocaleString(),
      subtext: 'Classified as HAM',
      icon: ShieldCheck,
      iconClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
      valueClass: 'text-emerald-300',
    },
    {
      label: 'Spam Detection Rate',
      value: rateText,
      subtext: 'Share of scanned messages',
      icon: Percent,
      iconClass: 'text-violet-400 bg-violet-500/10 border-violet-500/25',
      valueClass: 'text-violet-300',
      showBar: true,
      barValue: Math.min(100, Math.max(0, stats.spamRate)),
    },
  ];

  return (
    <section
      aria-label="Scan statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800/90 bg-[#0f172a] p-5 transition-colors hover:border-slate-700"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">{card.label}</p>
                <p
                  className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${card.valueClass}`}
                >
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${card.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            {card.showBar ? (
              <div className="mt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all duration-300"
                    style={{ width: `${card.barValue}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">{card.subtext}</p>
              </div>
            ) : (
              <p className="mt-3 text-[11px] text-slate-500">{card.subtext}</p>
            )}
          </div>
        );
      })}
    </section>
  );
}
