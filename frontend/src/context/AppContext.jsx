import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  HEALTH_POLL_INTERVAL_MS,
  HISTORY_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
} from '../config.js';
import {
  checkHealth,
  fetchModelInfo,
  setApiBaseUrl,
} from '../services/api.js';
import { computeWeeklyTrends } from '../utils/analytics.js';

const AppContext = createContext(null);

function loadStoredHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.message === 'string' &&
        (item.prediction === 'spam' || item.prediction === 'ham'),
    );
  } catch {
    return [];
  }
}

function loadStoredSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AppProvider({ children }) {
  const [settings, setSettingsState] = useState(() => {
    const initial = loadStoredSettings();
    setApiBaseUrl(initial.apiUrl);
    return initial;
  });

  const [history, setHistory] = useState(() => loadStoredHistory());
  const [apiStatus, setApiStatus] = useState({
    state: 'checking', // 'checking' | 'online' | 'model_error' | 'offline'
    modelFile: null,
    sklearnVersion: null,
    error: null,
    versionWarning: null,
    lastChecked: null,
  });
  const [isCheckingHealth, setIsCheckingHealth] = useState(true);
  const [modelInfo, setModelInfo] = useState(null);
  const [modelInfoLoading, setModelInfoLoading] = useState(false);
  const [modelInfoError, setModelInfoError] = useState(null);

  // Selected message / result shared across Analyzer and History Inspect flow
  const [analyzerDraft, setAnalyzerDraft] = useState('');
  const [activeResult, setActiveResult] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota or privacy restrictions
    }
  }, [history]);

  useEffect(() => {
    setApiBaseUrl(settings.apiUrl);
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const updateSettings = useCallback((patch) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      if (patch.apiUrl !== undefined) {
        setApiBaseUrl(next.apiUrl);
      }
      return next;
    });
  }, []);

  const refreshHealth = useCallback(
    async (overrideUrl) => {
      setIsCheckingHealth(true);
      try {
        const health = await checkHealth(undefined, overrideUrl);
        if (health.modelLoaded) {
          setApiStatus({
            state: 'online',
            modelFile: health.modelFile,
            sklearnVersion: health.sklearnVersion,
            error: null,
            versionWarning: health.versionWarning,
            lastChecked: new Date().toISOString(),
          });
        } else {
          setApiStatus({
            state: 'model_error',
            modelFile: health.modelFile,
            sklearnVersion: health.sklearnVersion,
            error: health.error,
            versionWarning: health.versionWarning,
            lastChecked: new Date().toISOString(),
          });
        }
        return health;
      } catch (err) {
        setApiStatus({
          state: 'offline',
          modelFile: null,
          sklearnVersion: null,
          error: err.message,
          versionWarning: null,
          lastChecked: new Date().toISOString(),
        });
        setModelInfo(null);
        return null;
      } finally {
        setIsCheckingHealth(false);
      }
    },
    [],
  );

  useEffect(() => {
    refreshHealth();
    if (!settings.autoHealthCheck) return undefined;
    const timer = window.setInterval(() => refreshHealth(), HEALTH_POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [refreshHealth, settings.autoHealthCheck, settings.apiUrl]);

  useEffect(() => {
    if (apiStatus.state !== 'online') {
      return undefined;
    }
    let cancelled = false;
    setModelInfoLoading(true);
    fetchModelInfo()
      .then((info) => {
        if (!cancelled) {
          setModelInfo(info);
          setModelInfoError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setModelInfoError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setModelInfoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [apiStatus.state, settings.apiUrl]);

  const addScan = useCallback(
    ({ message, prediction, confidence, probabilities }) => {
      const entry = {
        id: generateId(),
        message,
        prediction: prediction === 'spam' ? 'spam' : 'ham',
        confidence: typeof confidence === 'number' ? confidence : null,
        probabilities:
          probabilities && typeof probabilities === 'object' ? probabilities : null,
        timestamp: new Date().toISOString(),
      };
      if (settings.saveHistory) {
        setHistory((prev) => [entry, ...prev].slice(0, 500));
      }
      return entry;
    },
    [settings.saveHistory],
  );

  const removeScan = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setActiveResult(null);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const stats = useMemo(() => {
    const total = history.length;
    const spam = history.filter((item) => item.prediction === 'spam').length;
    const ham = total - spam;
    const spamRate = total > 0 ? (spam / total) * 100 : 0;
    const trends = computeWeeklyTrends(history);
    return { total, spam, ham, spamRate, trends };
  }, [history]);

  const value = useMemo(
    () => ({
      history,
      stats,
      addScan,
      removeScan,
      clearHistory,
      apiStatus,
      setApiStatus,
      isCheckingHealth,
      refreshHealth,
      modelInfo,
      modelInfoLoading,
      modelInfoError,
      settings,
      updateSettings,
      analyzerDraft,
      setAnalyzerDraft,
      activeResult,
      setActiveResult,
    }),
    [
      history,
      stats,
      addScan,
      removeScan,
      clearHistory,
      apiStatus,
      isCheckingHealth,
      refreshHealth,
      modelInfo,
      modelInfoLoading,
      modelInfoError,
      settings,
      updateSettings,
      analyzerDraft,
      activeResult,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
