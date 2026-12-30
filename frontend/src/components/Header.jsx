import React from 'react';
import { Menu, RefreshCw } from 'lucide-react';

export default function Header({
  apiStatus,
  isCheckingHealth,
  onRetryHealth,
  onOpenMobileMenu,
}) {
  let dotColor = 'bg-slate-500';
  let badgeClass = 'border-slate-700 bg-slate-800/70 text-slate-300';
  let statusText = 'Checking API...';
  let tooltipText = 'Checking FastAPI backend health';

  if (!isCheckingHealth) {
    if (apiStatus.state === 'online') {
      dotColor = 'bg-emerald-400';
      badgeClass = 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
      statusText = 'API Connected';
      tooltipText = `Model loaded (${apiStatus.modelFile || 'spam_model.pkl'}) • scikit-learn ${apiStatus.sklearnVersion || 'unknown'}`;
    } else if (apiStatus.state === 'model_error') {
      dotColor = 'bg-amber-400';
      badgeClass = 'border-amber-500/30 bg-amber-500/10 text-amber-300';
      statusText = 'Model Unavailable';
      tooltipText = apiStatus.error || 'Backend reachable, but spam_model.pkl failed to load.';
    } else if (apiStatus.state === 'offline') {
      dotColor = 'bg-rose-400';
      badgeClass = 'border-rose-500/30 bg-rose-500/10 text-rose-300';
      statusText = 'API Offline';
      tooltipText = apiStatus.error || 'Backend is unreachable. Click to retry.';
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-slate-100 sm:text-xl">
              SMS Spam Detection
            </h1>
            <p className="truncate text-xs text-slate-400">
              AI-powered SMS threat analysis
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetryHealth}
          title={tooltipText}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:brightness-110 ${badgeClass}`}
        >
          <span className="relative flex h-2 w-2">
            {apiStatus.state === 'online' && !isCheckingHealth && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            )}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
          </span>
          <span className="hidden sm:inline">{statusText}</span>
          <span className="sm:hidden">
            {apiStatus.state === 'online'
              ? 'Online'
              : apiStatus.state === 'model_error'
                ? 'No Model'
                : apiStatus.state === 'offline'
                  ? 'Offline'
                  : '...'}
          </span>
          <RefreshCw
            className={`h-3 w-3 opacity-80 ${isCheckingHealth ? 'animate-spin' : ''}`}
          />
        </button>
      </div>
    </header>
  );
}
