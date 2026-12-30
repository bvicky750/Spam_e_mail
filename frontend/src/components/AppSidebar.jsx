import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  ScanSearch,
  BarChart3,
  History,
  BrainCircuit,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Lock,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/analyzer', label: 'Analyzer', icon: ScanSearch },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/history', label: 'History', icon: History, showCount: true },
  { to: '/insights', label: 'Model', icon: BrainCircuit },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { history } = useApp();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r-[2px] border-[#0A0A0A] bg-white transition-all duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-64 lg:w-[76px]' : 'w-64'}`}
      >
        {/* Brand block matching reference top bar height */}
        <div
          className={`flex h-16 items-center border-b-[2px] border-[#0A0A0A] bg-[#0A0A0A] px-4 text-white ${
            collapsed ? 'lg:justify-center lg:px-2' : 'justify-between'
          }`}
        >
          <NavLink
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#FAFF38] text-[#0A0A0A]">
              <ShieldCheck className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <div className="font-editorial truncate text-2xl font-extrabold tracking-tight text-white">
                SMS/SHIELD
              </div>
              <div className="truncate font-mono text-[9px] font-semibold uppercase tracking-widest text-[#FAFF38]">
                AI THREAT FILTER
              </div>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 text-white hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5"
          aria-label="Main navigation"
        >
          {!collapsed && (
            <div className="mb-3 px-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink-muted">
              // Index
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center border-[1.5px] px-3 py-2.5 font-mono text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
                    collapsed ? 'lg:justify-center lg:px-0' : 'justify-between'
                  } ${
                    isActive
                      ? 'border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A] shadow-brutalSm'
                      : 'border-transparent text-[#0A0A0A] hover:border-[#0A0A0A] hover:bg-[#F4F4F0]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-[#0A0A0A] stroke-[2.2]' : 'text-[#0A0A0A]/75'
                        }`}
                      />
                      <span className={collapsed ? 'lg:hidden' : ''}>{item.label}</span>
                    </span>

                    {item.showCount && history.length > 0 && (
                      <span
                        className={`px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          collapsed ? 'lg:hidden' : ''
                        } ${
                          isActive
                            ? 'bg-[#0A0A0A] text-[#FAFF38]'
                            : 'bg-[#0A0A0A] text-white'
                        }`}
                      >
                        {history.length}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Privacy notice block */}
        <div className={`px-3 pb-3 ${collapsed ? 'lg:hidden' : ''}`}>
          <div className="border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] p-3.5 text-white">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAFF38]">
              <Lock className="h-3.5 w-3.5" />
              Local Inference
            </div>
            <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-white/75">
              Predictions execute locally via FastAPI. Zero third-party transmission.
            </p>
          </div>
        </div>

        {/* Collapse toggle */}
        <div className="hidden border-t-[2px] border-[#0A0A0A] p-3 lg:block">
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`flex w-full items-center gap-2.5 border-[1.5px] border-transparent px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#FAFF38] ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
