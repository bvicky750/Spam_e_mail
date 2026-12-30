/**
 * Pure analytics helpers built strictly from real persisted scan history.
 * Never fabricates demo values, historical baselines, or fake trends.
 */

export function toLocalDateKey(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatShortDateLabel(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatLongDateLabel(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Filter history items by preset range ('today' | '7d' | '30d' | 'all' | 'custom').
 */
export function filterHistoryByRange(history, range, customStart = '', customEnd = '') {
  if (!Array.isArray(history) || history.length === 0) return [];
  if (range === 'all') return history;

  const now = new Date();
  let start = null;
  let end = endOfDay(now);

  if (range === 'today') {
    start = startOfDay(now);
  } else if (range === '7d') {
    start = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  } else if (range === '30d') {
    start = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));
  } else if (range === 'custom') {
    if (customStart) {
      const [y, m, d] = customStart.split('-').map(Number);
      start = startOfDay(new Date(y, m - 1, d));
    }
    if (customEnd) {
      const [y, m, d] = customEnd.split('-').map(Number);
      end = endOfDay(new Date(y, m - 1, d));
    }
  }

  return history.filter((item) => {
    const dt = new Date(item.timestamp);
    if (Number.isNaN(dt.getTime())) return false;
    if (start && dt < start) return false;
    if (end && dt > end) return false;
    return true;
  });
}

/**
 * Build daily time series array from actual scan entries.
 * For 7d/30d presets, fills intermediate calendar days with 0 ONLY inside the
 * selected window when at least one real scan exists in the range.
 */
export function buildDailySeries(history, range = 'all') {
  if (!Array.isArray(history) || history.length === 0) return [];

  const buckets = new Map();
  let minTime = Infinity;
  let maxTime = -Infinity;

  for (const item of history) {
    const dt = new Date(item.timestamp);
    if (Number.isNaN(dt.getTime())) continue;
    const key = toLocalDateKey(dt);
    if (!key) continue;
    const time = startOfDay(dt).getTime();
    if (time < minTime) minTime = time;
    if (time > maxTime) maxTime = time;

    const current = buckets.get(key) || { dateKey: key, total: 0, spam: 0, ham: 0 };
    current.total += 1;
    if (item.prediction === 'spam') {
      current.spam += 1;
    } else {
      current.ham += 1;
    }
    buckets.set(key, current);
  }

  if (buckets.size === 0) return [];

  const series = [];
  if (range === '7d' || range === '30d') {
    const daysCount = range === '7d' ? 7 : 30;
    const today = startOfDay(new Date());
    for (let i = daysCount - 1; i >= 0; i -= 1) {
      const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = toLocalDateKey(dt);
      const entry = buckets.get(key) || { dateKey: key, total: 0, spam: 0, ham: 0 };
      series.push({
        ...entry,
        label: formatShortDateLabel(key),
        fullLabel: formatLongDateLabel(key),
      });
    }
    return series;
  }

  // For 'today', 'all', or 'custom': show actual dates present (spanning gap if short <= 45 days)
  const dayDiff = Math.round((maxTime - minTime) / 86400000);
  if (dayDiff > 0 && dayDiff <= 45) {
    const cursor = new Date(minTime);
    while (cursor.getTime() <= maxTime) {
      const key = toLocalDateKey(cursor);
      const entry = buckets.get(key) || { dateKey: key, total: 0, spam: 0, ham: 0 };
      series.push({
        ...entry,
        label: formatShortDateLabel(key),
        fullLabel: formatLongDateLabel(key),
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return series;
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .map((entry) => ({
      ...entry,
      label: formatShortDateLabel(entry.dateKey),
      fullLabel: formatLongDateLabel(entry.dateKey),
    }));
}

export function computeAnalyticsSummary(history) {
  const total = history.length;
  const spam = history.filter((item) => item.prediction === 'spam').length;
  const ham = total - spam;
  const spamPct = total > 0 ? (spam / total) * 100 : 0;
  const hamPct = total > 0 ? (ham / total) * 100 : 0;

  // Most active scanning day only if there are at least 2 scans on at least one distinct day
  let mostActiveDay = null;
  if (total > 0) {
    const counts = new Map();
    for (const item of history) {
      const key = toLocalDateKey(item.timestamp);
      if (!key) continue;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    if (counts.size > 0) {
      const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
      // Only report a "most active day" when there's more than 1 day OR >= 2 scans
      if (counts.size > 1 || sorted[0][1] >= 2) {
        mostActiveDay = {
          dateKey: sorted[0][0],
          label: formatLongDateLabel(sorted[0][0]),
          count: sorted[0][1],
        };
      }
    }
  }

  // Compute average model probability strictly from entries that have numeric confidence
  const withConf = history.filter((item) => typeof item.confidence === 'number');
  const avgConfidence =
    withConf.length > 0
      ? withConf.reduce((sum, item) => sum + item.confidence, 0) / withConf.length
      : null;

  return {
    total,
    spam,
    ham,
    spamPct,
    hamPct,
    mostActiveDay,
    avgConfidence,
    scoredCount: withConf.length,
  };
}

/**
 * Compute real 7-day vs previous 7-day comparison ONLY when valid historical data
 * exists in BOTH windows. Otherwise returns null so the UI never fabricates trends.
 */
export function computeWeeklyTrends(history) {
  if (!Array.isArray(history) || history.length === 0) return null;

  const now = new Date();
  const currStart = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  const prevStart = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13));
  const prevEnd = endOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7));

  const curr = [];
  const prev = [];

  for (const item of history) {
    const dt = new Date(item.timestamp);
    if (Number.isNaN(dt.getTime())) continue;
    if (dt >= currStart) curr.push(item);
    else if (dt >= prevStart && dt <= prevEnd) prev.push(item);
  }

  if (prev.length === 0 || curr.length === 0) {
    return null;
  }

  const pctChange = (c, p) => (p > 0 ? ((c - p) / p) * 100 : null);
  const currSpam = curr.filter((i) => i.prediction === 'spam').length;
  const prevSpam = prev.filter((i) => i.prediction === 'spam').length;
  const currHam = curr.length - currSpam;
  const prevHam = prev.length - prevSpam;
  const currRate = (currSpam / curr.length) * 100;
  const prevRate = (prevSpam / prev.length) * 100;

  return {
    totalPct: pctChange(curr.length, prev.length),
    spamPct: pctChange(currSpam, prevSpam),
    hamPct: pctChange(currHam, prevHam),
    rateDeltaPts: currRate - prevRate,
    label: 'vs prior 7d',
  };
}

export function formatRelativeTime(isoString) {
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '—';
  const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
