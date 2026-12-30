import React, { useMemo, useState } from 'react';
import {
  History,
  Trash2,
  Search,
  ShieldAlert,
  ShieldCheck,
  ArrowUpRight,
  X,
} from 'lucide-react';

function formatShortTime(isoString) {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function ScanHistoryTable({
  history,
  compact = false,
  onClearHistory,
  onRemoveScan,
  onInspectScan,
  onViewAll,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      if (!compact && filter !== 'all' && item.prediction !== filter) {
        return false;
      }
      if (!compact && query && !item.message.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [history, filter, searchQuery, compact]);

  const rows = compact ? filtered.slice(0, 6) : filtered;

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearHistory();
    setConfirmClear(false);
  };

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0f172a]">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/25 bg-violet-500/10 text-violet-400">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              {compact ? 'Recent Scan History' : 'Scan History'}
            </h2>
            <p className="text-xs text-slate-400">
              Stored locally in your browser — never sent to third-party services
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {compact && history.length > 0 && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-slate-800"
            >
              View all ({history.length})
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}

          {history.length > 0 && (
            <div className="flex items-center gap-1.5">
              {confirmClear ? (
                <>
                  <button
                    type="button"
                    onClick={handleClearClick}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/30"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleClearClick}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear History
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Filters (Full View Only) */}
      {!compact && history.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scanned messages..."
              className="w-full rounded-lg border border-slate-800 bg-[#0b1120] py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0b1120] p-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'spam', label: 'SPAM' },
              { id: 'ham', label: 'HAM' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  filter === opt.id
                    ? 'bg-slate-800 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table / Empty state */}
      {history.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-sm font-medium text-slate-300">No scans recorded yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Messages you analyze will appear here with their prediction and model probability.
          </p>
        </div>
      ) : rows.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-sm font-medium text-slate-300">No matching scan entries</p>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting your search query or prediction filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Message Preview</th>
                <th className="px-4 py-3">Prediction</th>
                <th className="px-4 py-3">Model Score</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rows.map((item) => {
                const isSpam = item.prediction === 'spam';
                const hasScore = typeof item.confidence === 'number';
                return (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <td className="max-w-md px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onInspectScan(item)}
                        className="line-clamp-1 max-w-md text-left font-mono text-xs text-slate-200 hover:text-cyan-300"
                        title={item.message}
                      >
                        {item.message}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                          isSpam
                            ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        }`}
                      >
                        {isSpam ? (
                          <ShieldAlert className="h-3 w-3" />
                        ) : (
                          <ShieldCheck className="h-3 w-3" />
                        )}
                        {isSpam ? 'SPAM' : 'HAM'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono tabular-nums text-slate-300">
                      {hasScore ? `${(item.confidence * 100).toFixed(2)}%` : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-400">
                      {formatShortTime(item.timestamp)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onInspectScan(item)}
                          className="rounded-md px-2 py-1 text-[11px] font-medium text-cyan-400 hover:bg-cyan-500/10"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveScan(item.id)}
                          aria-label="Delete scan entry"
                          className="rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
