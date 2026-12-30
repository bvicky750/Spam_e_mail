import React, { useMemo, useState } from 'react';
import {
  Search,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  X,
  History as HistoryIcon,
  Eye,
} from 'lucide-react';
import EmptyState from './EmptyState.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { filterHistoryByRange } from '../utils/analytics.js';

const PAGE_SIZE = 10;

function formatDateTime(isoString) {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function HistoryTable({
  history,
  onClearHistory,
  onRemoveScan,
  onInspectScan,
  emptyAction = null,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [page, setPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const filtered = useMemo(() => {
    const byDate = filterHistoryByRange(history, dateFilter, customStart, customEnd);
    const q = searchQuery.trim().toLowerCase();

    const matched = byDate.filter((item) => {
      if (classFilter !== 'all' && item.prediction !== classFilter) return false;
      if (q && !item.message.toLowerCase().includes(q)) return false;
      return true;
    });

    return [...matched].sort((a, b) => {
      const ta = new Date(a.timestamp).getTime() || 0;
      const tb = new Date(b.timestamp).getTime() || 0;
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
  }, [history, dateFilter, customStart, customEnd, classFilter, searchQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleResetFilters = () => {
    setSearchQuery('');
    setClassFilter('all');
    setDateFilter('all');
    setCustomStart('');
    setCustomEnd('');
    setSortOrder('newest');
    setPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    classFilter !== 'all' ||
    dateFilter !== 'all' ||
    customStart !== '' ||
    customEnd !== '';

  return (
    <>
      <section className="saas-card overflow-hidden">
        {/* Controls Toolbar */}
        <div className="space-y-3 border-b-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative min-w-[220px] flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0A0A0A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="SEARCH SMS MESSAGE TEXT..."
                className="w-full rounded-none border-[1.5px] border-[#0A0A0A] bg-white py-2 pl-9 pr-8 font-mono text-xs text-[#0A0A0A] placeholder-ink-muted focus:outline-none focus:shadow-brutalSm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-ink-muted hover:text-[#0A0A0A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
                  setPage(1);
                }}
                className="btn-secondary py-2 text-[11px]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
              </button>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="btn-danger-soft text-[11px]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear History
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex border-[1.5px] border-[#0A0A0A] bg-white">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'spam', label: 'Spam' },
                  { id: 'ham', label: 'Ham' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setClassFilter(opt.id);
                      setPage(1);
                    }}
                    className={`px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      classFilter === opt.id
                        ? 'bg-[#0A0A0A] text-[#FAFF38]'
                        : 'text-[#0A0A0A] hover:bg-[#FAFF38]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by date range"
                className="rounded-none border-[1.5px] border-[#0A0A0A] bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#0A0A0A] focus:outline-none"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="custom">Custom Range</option>
              </select>

              {dateFilter === 'custom' && (
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => {
                      setCustomStart(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Start date"
                    className="border-[1.5px] border-[#0A0A0A] bg-white px-2 py-1 text-[11px] text-[#0A0A0A]"
                  />
                  <span>—</span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => {
                      setCustomEnd(e.target.value);
                      setPage(1);
                    }}
                    aria-label="End date"
                    className="border-[1.5px] border-[#0A0A0A] bg-white px-2 py-1 text-[11px] text-[#0A0A0A]"
                  />
                </div>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-mono text-[10px] font-bold uppercase underline underline-offset-4 hover:bg-[#FAFF38]"
                >
                  Reset
                </button>
              )}
            </div>

            <span className="acid-tag tabular-nums">
              {filtered.length} / {history.length} Records
            </span>
          </div>
        </div>

        {/* Table Content */}
        {history.length === 0 ? (
          <EmptyState
            icon={HistoryIcon}
            title="No scans recorded"
            description="Your local prediction history will appear here automatically after analyzing messages."
            action={emptyAction}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching messages"
            description="Adjust your search query, classification badge, or date filter."
            action={
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn-secondary text-[11px]"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] font-mono text-[10px] font-bold uppercase tracking-widest text-[#FAFF38]">
                    <th className="px-5 py-3">Message</th>
                    <th className="px-4 py-3">Label</th>
                    <th className="px-4 py-3">Probability</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {paginatedRows.map((item) => {
                    const isSpam = item.prediction === 'spam';
                    const hasScore = typeof item.confidence === 'number';
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#FAFF38]/20"
                      >
                        <td className="max-w-md px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => onInspectScan(item)}
                            className="line-clamp-1 max-w-md text-left font-mono text-xs font-medium text-[#0A0A0A] hover:underline"
                            title={item.message}
                          >
                            {item.message}
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 border border-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              isSpam
                                ? 'bg-[#E61E32] text-white'
                                : 'bg-[#0D9B5E] text-white'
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
                        <td className="whitespace-nowrap px-4 py-3.5">
                          {hasScore ? (
                            <div className="flex items-center gap-2">
                              <div className="hidden h-2 w-14 overflow-hidden border border-[#0A0A0A] bg-white sm:block">
                                <div
                                  className={`h-full ${
                                    isSpam ? 'bg-[#E61E32]' : 'bg-[#0D9B5E]'
                                  }`}
                                  style={{ width: `${Math.min(100, item.confidence * 100)}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs font-bold text-[#0A0A0A] tabular-nums">
                                {(item.confidence * 100).toFixed(2)}%
                              </span>
                            </div>
                          ) : (
                            <span className="font-mono text-ink-muted">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-ink-secondary">
                          {formatDateTime(item.timestamp)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onInspectScan(item)}
                              className="inline-flex items-center gap-1 border border-transparent px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-[#FAFF38]"
                            >
                              <Eye className="h-3 w-3" />
                              Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveScan(item.id)}
                              aria-label="Delete scan entry"
                              className="p-1.5 text-ink-muted hover:bg-[#E61E32] hover:text-white"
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

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] px-5 py-3">
                <span className="font-mono text-[11px] font-bold uppercase text-[#0A0A0A] tabular-nums">
                  Page {safePage} / {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-secondary px-2.5 py-1.5 text-[10px]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="btn-secondary px-2.5 py-1.5 text-[10px]"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <ConfirmModal
        open={confirmOpen}
        title="Clear all history?"
        description="This will permanently delete all saved scan records and reset analytics stored in this browser. Your backend model is unaffected."
        confirmLabel="Clear History"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          onClearHistory();
          setConfirmOpen(false);
          setPage(1);
        }}
      />
    </>
  );
}
