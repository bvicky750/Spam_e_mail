import { useCallback, useEffect, useMemo, useState } from 'react';
import { HISTORY_STORAGE_KEY } from '../config.js';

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

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useScanHistory() {
  const [history, setHistory] = useState(() => loadStoredHistory());

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }, [history]);

  const addScan = useCallback(({ message, prediction, confidence, probabilities }) => {
    const entry = {
      id: generateId(),
      message,
      prediction: prediction === 'spam' ? 'spam' : 'ham',
      confidence: typeof confidence === 'number' ? confidence : null,
      probabilities:
        probabilities && typeof probabilities === 'object' ? probabilities : null,
      timestamp: new Date().toISOString(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 200));
    return entry;
  }, []);

  const removeScan = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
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
    return { total, spam, ham, spamRate };
  }, [history]);

  return {
    history,
    stats,
    addScan,
    removeScan,
    clearHistory,
  };
}
