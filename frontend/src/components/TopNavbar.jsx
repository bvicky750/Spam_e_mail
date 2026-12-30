import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, RefreshCw, ChevronRight, User } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const ROUTE_META = {
  '/': { title: 'OVERVIEW', breadcrumb: 'DASHBOARD' },
  '/analyzer': { title: 'MESSAGE ANALYZER', breadcrumb: 'ANALYZER' },
  '/analytics': { title: 'ANALYTICS & INSIGHTS', breadcrumb: 'ANALYTICS' },
  '/history': { title: 'SCAN HISTORY', breadcrumb: 'HISTORY' },
  '/insights': { title: 'MODEL INSIGHTS', breadcrumb: 'MODEL' },
  '/settings': { title: 'SETTINGS', breadcrumb: 'SETTINGS' },
};

export default function TopNavbar({ onOpenMobileMenu }) {
  const { pathname } = useLocation();
  const { apiStatus, isCheckingHealth, refreshHealth } = useApp();

  const meta = ROUTE_META[pathname] || ROUTE_META['/'];

  let dotClass = 'bg-white/60';
  let statusText = 'CHECKING';
  let title = 'Checking FastAPI backend connection';
  let pillStyle = 'bg-[#0A0A0A] text-white border-[#0A0A0A]';

  if (!isCheckingHealth) {
    if (apiStatus.state === 'online') {
      dotClass = 'bg-[#FAFF38]';
      statusText = 'API ONLINE';
      pillStyle = 'bg-[#0A0A0A] text-[#FAFF38] border-[#0A0A0A]';
      title = `Connected • Model: ${apiStatus.modelFile || 'spam_model.pkl'} • scikit-learn ${apiStatus.sklearnVersion || '—'}`;
    } else if (apiStatus.state === 'model_error') {
      dotClass = 'bg-amber-400';
      statusText = 'NO MODEL';
      pillStyle = 'bg-[#0A0A0A] text-amber-300 border-[#0A0A0A]';
      title = apiStatus.error || 'Backend online, but spam_model.pkl failed to load.';
    } else if (apiStatus.state === 'offline') {
      dotClass = 'bg-[#E61E32]';
      statusText = 'API OFFLINE';
      pillStyle = 'bg-[#E61E32] text-white border-[#0A0A0A]';
      title = apiStatus.error || 'Backend unreachable. Click to retry.';
    }
  }

  return (
    /* Electric Acid Yellow Top Bar — matches the CRTVTY/CON reference header */
    <header className="sticky top-0 z-30 border-b-[2px] border-[#0A0A0A] bg-[#FAFF38]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="border-[1.5px] border-[#0A0A0A] bg-white p-2 text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAFF38] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="hidden items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0A0A0A]/65 sm:flex"
            >
              <Link to="/" className="hover:text-[#0A0A0A] hover:underline">
                SMS/SHIELD
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-[#0A0A0A]">{meta.breadcrumb}</span>
            </nav>
            <h1 className="font-editorial truncate text-2xl font-extrabold tracking-tight text-[#0A0A0A] sm:text-[26px]">
              {meta.title}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Desktop quick links echo reference header */}
          <div className="hidden items-center gap-4 pr-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A0A0A] xl:flex">
            <Link to="/analyzer" className="hover:underline underline-offset-4">
              Analyze
            </Link>
            <Link to="/analytics" className="hover:underline underline-offset-4">
              Analytics
            </Link>
            <Link to="/insights" className="hover:underline underline-offset-4">
              Model
            </Link>
          </div>

          <button
            type="button"
            onClick={() => refreshHealth()}
            title={title}
            className={`inline-flex items-center gap-2 border-[1.5px] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_#0A0A0A] active:translate-x-0 active:translate-y-0 ${pillStyle}`}
          >
            <span className={`inline-flex h-2 w-2 ${dotClass}`} />
            <span>{statusText}</span>
            <RefreshCw
              className={`h-3 w-3 ${isCheckingHealth ? 'animate-spin' : ''}`}
            />
          </button>

          <Link
            to="/settings"
            title="Workspace Settings"
            className="flex h-8 w-8 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-white text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-[#FAFF38]"
            aria-label="Workspace settings"
          >
            <User className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
