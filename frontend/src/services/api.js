import { DEFAULT_API_BASE_URL } from '../config.js';

let activeBaseUrl = DEFAULT_API_BASE_URL;

export function setApiBaseUrl(url) {
  const cleaned = String(url || '').trim().replace(/\/+$/, '');
  activeBaseUrl = cleaned || DEFAULT_API_BASE_URL;
}

export function getApiBaseUrl() {
  return activeBaseUrl;
}

export class ApiError extends Error {
  constructor(message, { code = 'UNKNOWN', status = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeoutId);
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError(
        `Request timed out. Verify the backend is running at ${activeBaseUrl}.`,
        { code: 'TIMEOUT' },
      );
    }
    throw new ApiError(
      `Unable to reach the SMS Shield API at ${activeBaseUrl}. Make sure the FastAPI backend is running.`,
      { code: 'OFFLINE' },
    );
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function checkHealth(signal, overrideUrl) {
  const base = overrideUrl ? String(overrideUrl).trim().replace(/\/+$/, '') : activeBaseUrl;
  const response = await fetchWithTimeout(
    `${base}/health`,
    { method: 'GET', headers: { Accept: 'application/json' }, signal },
    5000,
  );

  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('Backend returned an invalid health response.', {
      code: 'SERVER_ERROR',
      status: response.status,
    });
  }

  return {
    reachable: true,
    httpStatus: response.status,
    modelLoaded: Boolean(data?.model_loaded),
    status: data?.status || (response.ok ? 'ok' : 'degraded'),
    modelFile: data?.model_file || null,
    sklearnVersion: data?.sklearn_version || null,
    hasPredictProba: Boolean(data?.has_predict_proba),
    classes: Array.isArray(data?.classes) ? data.classes : [],
    versionWarning: data?.version_warning || null,
    error: data?.error || null,
  };
}

export async function fetchModelInfo(signal) {
  const response = await fetchWithTimeout(
    `${activeBaseUrl}/model-info`,
    { method: 'GET', headers: { Accept: 'application/json' }, signal },
    6000,
  );

  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('Unable to parse model metadata response.', {
      code: 'SERVER_ERROR',
      status: response.status,
    });
  }

  if (!response.ok) {
    throw new ApiError(data?.detail || 'Model metadata is currently unavailable.', {
      code: response.status === 503 ? 'MODEL_UNAVAILABLE' : 'SERVER_ERROR',
      status: response.status,
    });
  }

  return data;
}

export async function predictMessage(message, signal) {
  const response = await fetchWithTimeout(
    `${activeBaseUrl}/predict`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ message }),
      signal,
    },
    10000,
  );

  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('Backend returned an invalid prediction response.', {
      code: 'SERVER_ERROR',
      status: response.status,
    });
  }

  if (!response.ok) {
    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail[0]?.msg || 'Invalid input provided.'
          : 'Prediction request failed.';

    if (response.status === 400 || response.status === 422) {
      throw new ApiError(detail, { code: 'VALIDATION', status: response.status });
    }
    if (response.status === 503) {
      throw new ApiError(detail, { code: 'MODEL_UNAVAILABLE', status: response.status });
    }
    throw new ApiError(detail, { code: 'SERVER_ERROR', status: response.status });
  }

  return {
    prediction: String(data.prediction || '').toLowerCase(),
    confidence: typeof data.confidence === 'number' ? data.confidence : null,
    probabilities:
      data.probabilities && typeof data.probabilities === 'object' ? data.probabilities : null,
    message: typeof data.message === 'string' ? data.message : message,
  };
}
