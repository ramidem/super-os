import { fetchSettings, updateSettings } from '@super-os/ui';
import type { UpdateAppSettingsInput } from '@super-os/contracts';
import {
  ACCENT_OPTIONS,
  DEFAULT_APP_ACCENTS,
  STORAGE_ACCENTS,
  STORAGE_API_URL,
  STORAGE_PORTS_REFRESH,
  STORAGE_THEME,
  type AccentColor,
  type AppId,
  type ThemeMode,
} from './settingsUtils';

const VALID_REFRESH = new Set([0, 60, 300, 600, 900, 1800, 3600]);

export interface StoredSettingsSnapshot {
  themeMode: ThemeMode;
  appAccents: Record<AppId, AccentColor>;
  apiBaseUrl: string;
  portsRefreshSec: number | null;
}

export function readStoredSettings(): StoredSettingsSnapshot {
  const fallback: StoredSettingsSnapshot = {
    themeMode: 'system',
    appAccents: DEFAULT_APP_ACCENTS,
    apiBaseUrl: '',
    portsRefreshSec: null,
  };
  try {
    const storedTheme = localStorage.getItem(STORAGE_THEME);
    const themeMode: ThemeMode =
      storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'system';

    let appAccents = DEFAULT_APP_ACCENTS;
    const rawAccents = localStorage.getItem(STORAGE_ACCENTS);
    if (rawAccents) {
      const parsed = JSON.parse(rawAccents) as Partial<Record<AppId, AccentColor>>;
      const valid = new Set(ACCENT_OPTIONS.map((o) => o.id));
      appAccents = {
        os: parsed.os && valid.has(parsed.os) ? parsed.os : DEFAULT_APP_ACCENTS.os,
        ports:
          parsed.ports && valid.has(parsed.ports)
            ? parsed.ports
            : DEFAULT_APP_ACCENTS.ports,
        tasks:
          parsed.tasks && valid.has(parsed.tasks)
            ? parsed.tasks
            : DEFAULT_APP_ACCENTS.tasks,
        design:
          parsed.design && valid.has(parsed.design)
            ? parsed.design
            : DEFAULT_APP_ACCENTS.design,
      };
    }

    const storedApiUrl = localStorage.getItem(STORAGE_API_URL);
    const apiBaseUrl = typeof storedApiUrl === 'string' ? storedApiUrl : '';

    const storedRefresh = localStorage.getItem(STORAGE_PORTS_REFRESH);
    const num = storedRefresh !== null ? Number(storedRefresh) : NaN;
    const portsRefreshSec = VALID_REFRESH.has(num) ? num : null;

    return { themeMode, appAccents, apiBaseUrl, portsRefreshSec };
  } catch {
    return fallback;
  }
}

export function readStoredApiUrl(): string {
  try {
    return localStorage.getItem(STORAGE_API_URL) ?? '';
  } catch {
    return '';
  }
}

export function writeStoredTheme(mode: ThemeMode): void {
  try {
    if (mode === 'system') {
      localStorage.removeItem(STORAGE_THEME);
    } else {
      localStorage.setItem(STORAGE_THEME, mode);
    }
  } catch {
    return;
  }
}

export function writeStoredAccents(accents: Record<AppId, AccentColor>): void {
  try {
    localStorage.setItem(STORAGE_ACCENTS, JSON.stringify(accents));
  } catch {
    return;
  }
}

export function writeStoredApiUrl(trimmed: string): void {
  try {
    if (trimmed) {
      localStorage.setItem(STORAGE_API_URL, trimmed);
    } else {
      localStorage.removeItem(STORAGE_API_URL);
    }
  } catch {
    return;
  }
}

export function writeStoredRefreshSec(sec: number): void {
  try {
    localStorage.setItem(STORAGE_PORTS_REFRESH, String(sec));
  } catch {
    return;
  }
}

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_LOCAL_URL ?? ''
).replace(/\/$/, '');

export function resolveApiBase(override: string): string {
  return (override.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
}

export function pushRemoteSettings(apiBase: string, patch: UpdateAppSettingsInput) {
  void updateSettings(apiBase, patch).catch(() => {});
}

export async function loadRemoteSettings(apiBase: string, signal: AbortSignal) {
  const remote = await fetchSettings(apiBase, signal).catch(() => null);
  if (!remote) return null;
  writeStoredTheme(remote.themeMode);
  writeStoredAccents(remote.appAccents);
  writeStoredRefreshSec(remote.portsRefreshSec);
  return remote;
}
