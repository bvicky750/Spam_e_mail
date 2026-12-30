import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, ScanSearch, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import HistoryTable from '../components/HistoryTable.jsx';

export default function HistoryPage() {
  const navigate = useNavigate();
  const { history, removeScan, clearHistory, setAnalyzerDraft, setActiveResult } = useApp();
  const { showToast } = useToast();

  const handleInspect = (entry) => {
    setAnalyzerDraft(entry.message);
    setActiveResult(entry);
    navigate('/analyzer');
  };

  const handleClearAll = () => {
    clearHistory();
    showToast('All local scan history has been cleared.', {
      type: 'info',
      title: 'History cleared',
    });
  };

  const handleRemoveOne = (id) => {
    removeScan(id);
    showToast('Scan record removed.', { type: 'info' });
  };

  const handleExportCsv = () => {
    if (history.length === 0) return;
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['timestamp', 'prediction', 'confidence', 'message'].join(','),
      ...history.map((item) =>
        [
          escape(item.timestamp),
          escape(item.prediction),
          item.confidence !== null && item.confidence !== undefined ? item.confidence : '',
          escape(item.message),
        ].join(','),
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sms-shield-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${history.length} records locally as CSV.`, {
      type: 'success',
      title: 'Export complete',
    });
  };

  return (
    <div className="animate-fade-in-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="acid-tag">Local Log</span>
          <h2 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-[#0A0A0A] sm:text-5xl">
            Scan History
          </h2>
          <p className="mt-1.5 font-mono text-xs text-ink-secondary">
            Search, filter, sort, and review every SMS prediction stored in this browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {history.length > 0 && (
            <button type="button" onClick={handleExportCsv} className="btn-secondary text-[11px]">
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          )}
          <Link to="/analyzer" className="btn-primary text-[11px]">
            <ScanSearch className="h-3.5 w-3.5" />
            New Scan
          </Link>
        </div>
      </div>

      <HistoryTable
        history={history}
        onClearHistory={handleClearAll}
        onRemoveScan={handleRemoveOne}
        onInspectScan={handleInspect}
        emptyAction={
          <Link to="/analyzer" className="btn-primary text-[11px]">
            <ScanSearch className="h-3.5 w-3.5" />
            Analyze First Message
          </Link>
        }
      />

      <div className="flex items-center gap-2 font-mono text-[11px] text-ink-secondary">
        <Lock className="h-3.5 w-3.5 text-[#0A0A0A]" />
        Messages remain privately inside browser localStorage and are never exposed publicly.
      </div>
    </div>
  );
}
