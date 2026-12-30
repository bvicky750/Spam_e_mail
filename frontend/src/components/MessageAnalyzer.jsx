import React from 'react';
import {
  ScanSearch,
  Trash2,
  Loader2,
  AlertTriangle,
  WifiOff,
  CornerDownLeft,
  Sparkles,
} from 'lucide-react';
import { MAX_MESSAGE_LENGTH } from '../config.js';

const EXAMPLE_MESSAGES = [
  {
    label: 'Prize scam',
    tone: 'spam',
    text: 'URGENT! You have won a $1,000 gift card. Claim now at http://example-prize.invalid before midnight!',
  },
  {
    label: 'Bank phishing',
    tone: 'spam',
    text: 'FINAL NOTICE: Your account has been suspended. Verify your identity immediately by calling 0800-000-1234 to claim your refund.',
  },
  {
    label: 'Personal SMS',
    tone: 'ham',
    text: 'Hey, are we still meeting for coffee at 3pm today? Let me know if you need me to grab anything.',
  },
  {
    label: 'Delivery note',
    tone: 'ham',
    text: 'I am on my way home now, should reach by 6:30 PM. Can you keep the front door unlocked?',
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
    <section className="saas-card flex flex-col p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A]">
            <ScanSearch className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
              SMS Message Input
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
              Live endpoint: <span className="bg-[#0A0A0A] px-1.5 py-0.5 text-[#FAFF38]">POST /predict</span>
            </p>
          </div>
        </div>

        <span className="hidden items-center gap-1 border border-[#0A0A0A] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0A0A0A] sm:inline-flex">
          Ctrl <CornerDownLeft className="h-3 w-3" /> analyze
        </span>
      </div>

      {/* Offline warning */}
      {apiStatus.state === 'offline' && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-start justify-between gap-3 border-[1.5px] border-[#0A0A0A] bg-[#E61E32] p-3.5 text-xs text-white"
        >
          <div className="flex items-start gap-2.5">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-mono text-[11px] font-bold uppercase">
                Backend API Offline
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-white/90">
                Start your FastAPI server to run real predictions using spam_model.pkl.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetryHealth}
            className="border border-white bg-[#0A0A0A] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#FAFF38] hover:bg-white hover:text-[#0A0A0A]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Model error warning */}
      {apiStatus.state === 'model_error' && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] p-3.5 text-xs text-[#0A0A0A]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-mono text-[11px] font-bold uppercase">
              ML model not loaded on server
            </p>
            <p className="mt-0.5 font-mono text-[11px]">
              {apiStatus.error || 'Verify model/spam_model.pkl exists on the backend server.'}
            </p>
          </div>
        </div>
      )}

      {/* Textarea */}
      <div className="flex-1">
        <label htmlFor="sms-message-input" className="sr-only">
          SMS message text
        </label>
        <textarea
          id="sms-message-input"
          rows={8}
          value={message}
          onChange={(e) => onChangeMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste your SMS message here to check whether it is spam or legitimate..."
          className={`w-full resize-y rounded-none border-[1.5px] bg-[#FAF9F6] p-4 font-mono text-sm leading-relaxed text-[#0A0A0A] placeholder-ink-muted transition-all focus:bg-white focus:outline-none focus:shadow-brutalSm ${
            validationError || overLimit
              ? 'border-[#E61E32]'
              : 'border-[#0A0A0A]'
          }`}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-secondary">
            <Sparkles className="h-3.5 w-3.5 text-[#0A0A0A]" />
            Load test text (hits real model)
          </span>
          <span
            className={`font-mono text-[11px] font-bold tabular-nums ${
              overLimit
                ? 'bg-[#E61E32] px-1.5 py-0.5 text-white'
                : nearLimit
                  ? 'bg-[#FAFF38] px-1.5 py-0.5 text-[#0A0A0A]'
                  : 'text-ink-secondary'
            }`}
          >
            {charCount.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLE_MESSAGES.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => onChangeMessage(example.text)}
              className={`border-[1.5px] border-[#0A0A0A] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-all hover:-translate-x-px hover:-translate-y-px hover:shadow-[2px_2px_0px_#0A0A0A] ${
                example.tone === 'spam'
                  ? 'bg-[#FFF0F1] text-[#B31222] hover:bg-[#E61E32] hover:text-white'
                  : 'bg-[#E7F9F0] text-[#086D42] hover:bg-[#0D9B5E] hover:text-white'
              }`}
            >
              {example.label}
            </button>
          ))}
        </div>

        {validationError && (
          <p
            role="alert"
            className="mt-3.5 flex items-center gap-2 border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] px-3.5 py-2.5 font-mono text-xs font-bold text-[#0A0A0A]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {validationError}
          </p>
        )}

        {apiError && (
          <p
            role="alert"
            className="mt-3.5 flex items-start gap-2 border-[1.5px] border-[#0A0A0A] bg-[#E61E32] px-3.5 py-2.5 font-mono text-xs font-bold text-white"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiError}</span>
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
        <button
          type="button"
          onClick={onClear}
          disabled={!message && !validationError && !apiError}
          className="btn-secondary"
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </button>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing || overLimit}
          className="btn-primary min-w-[190px]"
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
