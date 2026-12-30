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
      <section className="saas-card-dark flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center border-[2px] border-[#FAFF38] bg-[#0A0A0A]">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#FAFF38] border-t-transparent" />
        </div>
        <h3 className="font-editorial mt-5 text-3xl font-extrabold uppercase text-[#FAFF38]">
          Classifying...
        </h3>
        <p className="mt-2 max-w-xs font-mono text-[11px] leading-relaxed text-white/75">
          Vectorizing text with TF-IDF and scoring via Complement Naive Bayes.
        </p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="relative flex h-full flex-col items-center justify-center overflow-hidden border-[1.5px] border-dashed border-[#0A0A0A] bg-[#FAF9F6] p-8 text-center">
        {/* Orbital ring motif matching reference */}
        <svg
          className="pointer-events-none h-24 w-36 text-[#0A0A0A]/20"
          viewBox="0 0 180 110"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="90"
            cy="55"
            rx="78"
            ry="24"
            transform="rotate(-14 90 55)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="90" cy="55" r="24" fill="#FAFF38" stroke="#0A0A0A" strokeWidth="1.5" />
        </svg>
        <Shield className="relative -mt-[70px] mb-9 h-6 w-6 text-[#0A0A0A]" />
        <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
          Awaiting Input
        </h3>
        <p className="mt-2 max-w-xs font-mono text-[11px] leading-relaxed text-ink-secondary">
          Paste any SMS message on the left and click ANALYZE MESSAGE to inspect the live model verdict.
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
      className="saas-card flex h-full animate-fade-in-up flex-col justify-between overflow-hidden shadow-brutal"
    >
      <div>
        {/* High-contrast verdict header */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b-[2px] border-[#0A0A0A] px-5 py-5 sm:px-6 ${
            isSpam ? 'bg-[#E61E32] text-white' : 'bg-[#0D9B5E] text-white'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A]">
              {isSpam ? (
                <ShieldAlert className="h-6 w-6 stroke-[2.2]" />
              ) : (
                <ShieldCheck className="h-6 w-6 stroke-[2.2]" />
              )}
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/85">
                Classification Verdict
              </p>
              <h2 className="font-editorial text-4xl font-extrabold uppercase tracking-tight text-white">
                {isSpam ? 'SPAM' : 'HAM / SAFE'}
              </h2>
            </div>
          </div>

          <span className="border-[1.5px] border-[#0A0A0A] bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0A0A]">
            {isSpam ? 'THREAT' : 'LEGITIMATE'}
          </span>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 sm:p-6">
          {/* Model Probability */}
          <div className="border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0A0A]">
                <BarChart3 className="h-3.5 w-3.5" />
                Model Probability ({isSpam ? 'spam' : 'ham'})
              </span>
              <span className="font-editorial text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                {hasConfidence ? `${confidencePct.toFixed(2)}%` : 'N/A'}
              </span>
            </div>

            {hasConfidence ? (
              <>
                <div className="mt-2.5 h-3 w-full overflow-hidden border-[1.5px] border-[#0A0A0A] bg-white">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isSpam ? 'bg-[#E61E32]' : 'bg-[#0D9B5E]'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, confidencePct))}%` }}
                  />
                </div>
                <p className="mt-2 font-mono text-[10px] text-ink-secondary">
                  Direct <span className="text-[#0A0A0A] font-bold">predict_proba()</span>:{' '}
                  {result.confidence.toFixed(4)} — probability, not certainty.
                </p>
              </>
            ) : (
              <p className="mt-2 font-mono text-[10px] text-ink-secondary">
                No probability score returned by the estimator.
              </p>
            )}

            {probabilities && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
                {Object.entries(probabilities).map(([cls, prob]) => (
                  <div
                    key={cls}
                    className="flex items-center justify-between border border-[#0A0A0A] bg-white px-3 py-1.5"
                  >
                    <span className="font-mono text-[10px] font-bold uppercase text-ink-secondary">
                      {cls}
                    </span>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#0A0A0A]">
                      {(Number(prob) * 100).toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Original Message */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="acid-tag">Original Message</span>
              {result.timestamp && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-muted">
                  <Clock className="h-3 w-3" />
                  {formatTimestamp(result.timestamp)}
                </span>
              )}
            </div>
            <div className="max-h-36 overflow-y-auto whitespace-pre-wrap break-words border-[1.5px] border-[#0A0A0A] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#0A0A0A]">
              {result.message}
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="border-t-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] px-5 py-3 text-white sm:px-6">
        <div className="flex items-start gap-2 font-mono text-[10px] leading-relaxed text-white/80">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FAFF38]" />
          <p>
            ML statistical prediction — not a guaranteed verdict. Always verify unexpected links or urgent requests independently.
          </p>
        </div>
      </div>
    </section>
  );
}
