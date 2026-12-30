import React, { useState } from 'react';
import {
  Server,
  RotateCcw,
  CheckCircle2,
  Trash2,
  Download,
  Shield,
  Sliders,
} from 'lucide-react';
import { DEFAULT_API_BASE_URL } from '../config.js';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    history,
    clearHistory,
    refreshHealth,
    isCheckingHealth,
    apiStatus,
  } = useApp();
  const { showToast } = useToast();

  const [apiUrlInput, setApiUrlInput] = useState(settings.apiUrl);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleSaveApiUrl = async (e) => {
    e.preventDefault();
    const cleaned = apiUrlInput.trim().replace(/\/+$/, '');
    if (!cleaned) {
      showToast('Please enter a valid backend API URL.', { type: 'error' });
      return;
    }
    try {
      // eslint-disable-next-line no-new
      new URL(cleaned);
    } catch {
      showToast('API URL must include protocol, e.g. http://127.0.0.1:8000', {
        type: 'error',
      });
      return;
    }

    updateSettings({ apiUrl: cleaned });
    const res = await refreshHealth(cleaned);
    if (res?.modelLoaded) {
      showToast('Connected and model is ready.', {
        type: 'success',
        title: 'API URL saved',
      });
    } else if (res) {
      showToast('Backend reachable, but model is not loaded.', {
        type: 'warning',
        title: 'API URL saved',
      });
    } else {
      showToast('Saved URL, but backend is currently unreachable.', {
        type: 'warning',
        title: 'Offline endpoint',
      });
    }
  };

  const handleResetUrl = () => {
    setApiUrlInput(DEFAULT_API_BASE_URL);
    updateSettings({ apiUrl: DEFAULT_API_BASE_URL });
    refreshHealth(DEFAULT_API_BASE_URL);
    showToast(`Reset API endpoint to ${DEFAULT_API_BASE_URL}`, { type: 'info' });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sms-shield-history-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${history.length} scan records locally.`, {
      type: 'success',
      title: 'JSON downloaded',
    });
  };

  return (
    <div className="animate-fade-in-up max-w-4xl space-y-6">
      <div>
        <span className="acid-tag">Configuration</span>
        <h2 className="font-editorial mt-2 text-4xl font-extrabold uppercase text-[#0A0A0A] sm:text-5xl">
          Settings
        </h2>
        <p className="mt-1.5 font-mono text-xs text-ink-secondary">
          Manage your local FastAPI connection, privacy controls, and browser storage.
        </p>
      </div>

      {/* Backend API */}
      <section className="saas-card p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b-[1.5px] border-[#0A0A0A] pb-4">
          <div className="flex h-9 w-9 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#FAFF38] text-[#0A0A0A]">
            <Server className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
              Backend API Endpoint
            </h3>
            <p className="font-mono text-[10px] uppercase text-ink-secondary">
              FastAPI server hosting spam_model.pkl
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveApiUrl} className="mt-4 space-y-3">
          <label
            htmlFor="api-url-input"
            className="block font-mono text-[11px] font-bold uppercase text-[#0A0A0A]"
          >
            Base URL
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              id="api-url-input"
              type="text"
              value={apiUrlInput}
              onChange={(e) => setApiUrlInput(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="flex-1 rounded-none border-[1.5px] border-[#0A0A0A] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-xs text-[#0A0A0A] focus:bg-white focus:outline-none focus:shadow-brutalSm"
            />
            <button
              type="submit"
              disabled={isCheckingHealth}
              className="btn-primary text-[11px]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Save &amp; Test
            </button>
            <button
              type="button"
              onClick={handleResetUrl}
              className="btn-secondary text-[11px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Default
            </button>
          </div>

          <p className="font-mono text-[11px] text-ink-secondary">
            STATUS:{' '}
            <span
              className={`px-1.5 py-0.5 font-bold uppercase ${
                apiStatus.state === 'online'
                  ? 'bg-[#0D9B5E] text-white'
                  : apiStatus.state === 'model_error'
                    ? 'bg-[#FAFF38] text-[#0A0A0A]'
                    : 'bg-[#E61E32] text-white'
              }`}
            >
              {apiStatus.state === 'online'
                ? 'Connected (Model Loaded)'
                : apiStatus.state === 'model_error'
                  ? 'Reachable (No Model)'
                  : apiStatus.state === 'offline'
                    ? 'Offline'
                    : 'Checking'}
            </span>
          </p>
        </form>
      </section>

      {/* Preferences */}
      <section className="saas-card p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b-[1.5px] border-[#0A0A0A] pb-4">
          <div className="flex h-9 w-9 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFF38]">
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
              Preferences
            </h3>
            <p className="font-mono text-[10px] uppercase text-ink-secondary">
              Polling and browser persistence
            </p>
          </div>
        </div>

        <div className="mt-2 divide-y divide-line">
          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase text-[#0A0A0A]">
                Automatic health checks
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
                Poll GET /health every 15 seconds for live connection status.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoHealthCheck}
              onChange={(e) => updateSettings({ autoHealthCheck: e.target.checked })}
              className="h-4 w-4 accent-[#0A0A0A]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase text-[#0A0A0A]">
                Save scan history locally
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
                Store predictions in localStorage to power Overview and Analytics charts.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.saveHistory}
              onChange={(e) => updateSettings({ saveHistory: e.target.checked })}
              className="h-4 w-4 accent-[#0A0A0A]"
            />
          </label>
        </div>
      </section>

      {/* Data & Privacy */}
      <section className="saas-card p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b-[1.5px] border-[#0A0A0A] pb-4">
          <div className="flex h-9 w-9 items-center justify-center border-[1.5px] border-[#0A0A0A] bg-[#0D9B5E] text-white">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-editorial text-2xl font-extrabold uppercase text-[#0A0A0A]">
              Data &amp; Privacy
            </h3>
            <p className="font-mono text-[10px] uppercase text-ink-secondary">
              {history.length} records stored locally
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md font-mono text-[11px] leading-relaxed text-ink-secondary">
            Zero third-party telemetry. Clearing history only removes records stored in this browser.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleExportJson}
              className="btn-secondary text-[11px]"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={() => setConfirmClearOpen(true)}
              className="btn-danger-soft text-[11px]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Local Data
            </button>
          </div>
        </div>
      </section>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear all stored scans?"
        description="This permanently removes all saved SMS scan history and resets your analytics charts in this browser."
        confirmLabel="Delete All"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          clearHistory();
          setConfirmClearOpen(false);
          showToast('Local scan history deleted.', { type: 'info' });
        }}
      />
    </div>
  );
}
