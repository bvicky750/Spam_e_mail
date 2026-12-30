const rawApiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const DEFAULT_API_BASE_URL = rawApiUrl.replace(/\/+$/, '');
export const API_BASE_URL = DEFAULT_API_BASE_URL;
export const MAX_MESSAGE_LENGTH = 10000;
export const HISTORY_STORAGE_KEY = 'sms_shield_scan_history_v1';
export const SETTINGS_STORAGE_KEY = 'sms_shield_settings_v1';
export const HEALTH_POLL_INTERVAL_MS = 15000;

export const DEFAULT_SETTINGS = {
  apiUrl: DEFAULT_API_BASE_URL,
  autoHealthCheck: true,
  saveHistory: true,
};
