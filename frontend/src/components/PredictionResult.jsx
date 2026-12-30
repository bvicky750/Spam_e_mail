import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Shield,
  Info,
  Clock,
  BarChart3,
} from 'lucide-react';

function formatTimestamp(isoString) {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function PredictionResult({ result, isAnalyzing }) {
  if (isAnalyzing) {
    return (
      <section className="flex flex-col items-center justify-center rounded-xl border border-slate-800/90 bg-[#0f172a] p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-100">
          Running ML Classification
        </h3>
        <p className="mt-1 max-w-xs text-xs text-slate-400">
          Vectorizing text with TF-IDF and scoring with Complement Naive Bayes...
        </p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0f172a]/70 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-500">
          <Shield className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-200">
          Awaiting Message Analysis
        </h3>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-400">
          Paste an SMS message into the analyzer and click <strong className="text-slate-300">Analyze Message</strong> to inspect the real prediction from your trained model.
        </p>
      </section>
    );
  }

  const isSpam = result.prediction === 'spam';
  const hasConfidence = typeof result.confidence === 'number';
  const confidencePct = hasConfidence ? result.confidence * 100 : null;
  const probabilities =
    result.probabilities && typeof result.probabilities === 'object'
      ? result.probabilities
      : null;

  return (
    <section
      aria-live="polite"
      className={`flex flex-col justify-between rounded-xl border bg-[#0f172a] p-5 sm:p-6 ${
        isSpam ? 'border-rose-500/40' : 'border-emerald-500/40'
      }`}
    >
      <div>
        {/* Status Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                isSpam
                  ? 'border-rose-500/35 bg-rose-500/15 text-rose-400'
                  : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-400'
              }`}
            >
              {isSpam ? (
                <ShieldAlert className="h-6 w-6" />
              ) : (
                <ShieldCheck className="h-6 w-6" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Classification Verdict
              </p>
              <h2
                className={`text-xl font-bold tracking-tight ${
                  isSpam ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {isSpam ? 'SPAM' : 'HAM (Legitimate Message)'}
              </h2>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
              isSpam
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            {isSpam ? 'Threat Detected' : 'No Spam Pattern'}
          </span>
        </div>

        {/* Model Probability */}
        <div className="mt-5 rounded-lg border border-slate-800 bg-[#0b1120] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
              Model Probability ({isSpam ? 'spam' : 'ham'})
            </span>
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                hasConfidence
                  ? isSpam
                    ? 'text-rose-300'
                    : 'text-emerald-300'
                  : 'text-slate-400'
              }`}
            >
              {hasConfidence ? `${confidencePct.toFixed(2)}%` : 'Not available'}
            </span>
          </div>

          {hasConfidence ? (
            <>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isSpam ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, confidencePct))}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                Direct <code className="font-mono text-slate-400">predict_proba()</code> output:{' '}
                <code className="font-mono text-slate-300">{result.confidence.toFixed(4)}</code>{' '}
                (model probability, not guaranteed certainty).
              </p>
            </>
          ) : (
            <p className="mt-2 text-[11px] text-slate-500">
              The loaded model did not return a probability score for this prediction.
            </p>
          )}

          {/* Class probability split */}
          {probabilities && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3">
              {Object.entries(probabilities).map(([cls, prob]) => (
                <div
                  key={cls}
                  className="flex items-center justify-between rounded-md border border-slate-800/70 bg-slate-900/60 px-2.5 py-1.5"
                >
                  <span className="text-[11px] font-medium uppercase text-slate-400">
                    {cls}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-200">
                    {(Number(prob) * 100).toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Original Message */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Analyzed Message</span>
            {result.timestamp && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <Clock className="h-3 w-3" />
                {formatTimestamp(result.timestamp)}
              </span>
            )}
          </div>
          <div className="max-h-36 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-[#0b1120] p-3 font-mono text-xs leading-relaxed text-slate-200">
            {result.message}
          </div>
        </div>
      </div>

      {/* ML Disclaimer */}
      <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-[11px] leading-relaxed text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
        <p>
          This is a machine-learning prediction produced by the trained Complement Naive Bayes
          pipeline based on text patterns — not a guaranteed verdict. Always verify unexpected
          links, codes, or payment requests independently.
        </p>
      </div>
    </section>
  );
}
