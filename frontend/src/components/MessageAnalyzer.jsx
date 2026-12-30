import React from 'react';
import {
  ScanSearch,
  Trash2,
  Loader2,
  AlertTriangle,
  WifiOff,
  CornerDownLeft,
} from 'lucide-react';
import { MAX_MESSAGE_LENGTH } from '../config.js';

const EXAMPLE_MESSAGES = [
  {
    label: 'Spam sample',
    text: 'URGENT! You have won a $1,000 gift card. Claim now at http://example-prize.invalid before midnight!',
  },
  {
    label: 'Legitimate sample',
    text: 'Hey, are we still meeting for coffee at 3pm today? Let me know if you need me to grab anything.',
  },
];

export default function MessageAnalyzer({
  message,
  onChangeMessage,
  onAnalyze,
  onClear,
  isAnalyzing,
  validationError,
  apiError,
  apiStatus,
  onRetryHealth,
}) {
  const charCount = message.length;
  const nearLimit = charCount > MAX_MESSAGE_LENGTH * 0.9;
  const overLimit = charCount > MAX_MESSAGE_LENGTH;

  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      if (!isAnalyzing) {
        onAnalyze();
      }
    }
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-800/90 bg-[#0f172a] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
            <ScanSearch className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Message Analyzer</h2>
            <p className="text-xs text-slate-400">
              Evaluated in real time via <code className="font-mono text-cyan-400/90">POST /predict</code>
            </p>
          </div>
        </div>

        <span className="hidden items-center gap-1 rounded border border-slate-800 bg-slate-900/70 px-2 py-1 font-mono text-[11px] text-slate-500 sm:inline-flex">
          Ctrl <CornerDownLeft className="h-3 w-3" /> to analyze
        </span>
      </div>

      {/* Offline warning banner */}
      {apiStatus.state === 'offline' && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
        >
          <div className="flex items-start gap-2.5">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div>
              <p className="font-medium text-rose-100">Backend API is currently offline</p>
              <p className="mt-0.5 text-rose-200/80">
                Start the FastAPI server to run real predictions with <code className="font-mono">spam_model.pkl</code>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetryHealth}
            className="shrink-0 rounded-md border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-100 hover:bg-rose-500/25"
          >
            Retry
          </button>
        </div>
      )}

      {apiStatus.state === 'model_error' && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <p className="font-medium text-amber-100">ML model not loaded on server</p>
            <p className="mt-0.5 text-amber-200/80">
              {apiStatus.error || 'Ensure model/spam_model.pkl exists and is compatible with your scikit-learn version.'}
            </p>
          </div>
        </div>
      )}

      {/* Textarea */}
      <div className="flex-1">
        <label htmlFor="sms-message-input" className="sr-only">
          SMS Message Input
        </label>
        <textarea
          id="sms-message-input"
          rows={7}
          value={message}
          onChange={(e) => onChangeMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste your SMS message here to check whether it is spam or legitimate..."
          className={`w-full resize-y rounded-lg border bg-[#0b1120] p-4 font-sans text-sm leading-relaxed text-slate-100 placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 ${
            validationError || overLimit
              ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-800 focus:border-cyan-500/60 focus:ring-cyan-500/20'
          }`}
        />

        {/* Character count & quick fill examples */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500">Fill text:</span>
            {EXAMPLE_MESSAGES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => onChangeMessage(example.text)}
                className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400 transition-colors hover:border-slate-700 hover:text-cyan-300"
              >
                {example.label}
              </button>
            ))}
          </div>

          <span
            className={`font-mono text-[11px] tabular-nums ${
              overLimit
                ? 'font-semibold text-rose-400'
                : nearLimit
                  ? 'text-amber-400'
                  : 'text-slate-500'
            }`}
          >
            {charCount.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()} chars
          </span>
        </div>

        {/* Inline validation error */}
        {validationError && (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            {validationError}
          </p>
        )}

        {/* API error during prediction */}
        {apiError && (
          <p
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <span>{apiError}</span>
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800/80 pt-4">
        <button
          type="button"
          onClick={onClear}
          disabled={!message && !validationError && !apiError}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </button>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing || overLimit}
          className="inline-flex min-w-[172px] items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <ScanSearch className="h-4 w-4" />
              Analyze Message
            </>
          )}
        </button>
      </div>
    </section>
  );
}
