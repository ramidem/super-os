'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getAuthHeaders, tracedFetch } from '@super-os/ui';
import type { AppSettings, UpdateAppSettingsInput } from '@super-os/contracts';

const STORAGE_THEME = 'super-os-theme';
const STORAGE_ACCENTS = 'super-os-app-accents';
const STORAGE_API_URL = 'super-os-api-url';
const STORAGE_PORTS_REFRESH = 'super-os-ports-refresh-sec';
const DEFAULT_ACCENT = 'green';
const DEFAULT_REFRESH_SEC = 600;
const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

type ThemeMode = 'system' | 'light' | 'dark';

interface AppSettingsContextValue {
  effectiveTheme: 'light' | 'dark';
  toggleTheme: () => void;
  apiBaseUrl: string;
  portsRefreshSec: number;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

function resolveApiBase(override: string): string {
  return (override.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
}

function pushRemoteSettings(apiBase: string, patch: UpdateAppSettingsInput) {
  void getAuthHeaders()
    .then((authHeaders) =>
      tracedFetch(
        `${apiBase}/settings`,
        {
          method: 'PUT',
          headers: { 'content-type': 'application/json', ...authHeaders },
          body: JSON.stringify(patch),
        },
        'settings',
      ),
    )
    .catch(() => {});
}

function getSystemScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyScheme(mode: ThemeMode) {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (mode === 'system') {
    delete root.dataset.theme;
    if (meta) meta.setAttribute('content', 'light dark');
  } else {
    root.dataset.theme = mode;
    if (meta) meta.setAttribute('content', mode);
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>('dark');
  const [apiBaseUrl, setApiBaseUrl] = useState('');
  const [portsRefreshSec, setPortsRefreshSec] = useState(DEFAULT_REFRESH_SEC);

  useEffect(() => {
    const syncSystem = () => setSystemScheme(getSystemScheme());
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', syncSystem);
    let cancelled = false;
    const controller = new AbortController();

    queueMicrotask(() => {
      if (cancelled) return;
      syncSystem();
      let storedApi = '';
      try {
        const savedTheme = localStorage.getItem(STORAGE_THEME);
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeMode(savedTheme);
          applyScheme(savedTheme);
        } else {
          applyScheme('system');
        }
        const rawAccents = localStorage.getItem(STORAGE_ACCENTS);
        let accent = DEFAULT_ACCENT;
        if (rawAccents) {
          const parsed = JSON.parse(rawAccents) as Record<string, string>;
          if (parsed && typeof parsed.ports === 'string') accent = parsed.ports;
        }
        document.documentElement.dataset.appAccent = accent;
        storedApi = localStorage.getItem(STORAGE_API_URL) ?? '';
        if (storedApi) setApiBaseUrl(storedApi);
        const savedRefresh = localStorage.getItem(STORAGE_PORTS_REFRESH);
        if (savedRefresh !== null) {
          const num = Number(savedRefresh);
          if (Number.isFinite(num) && num >= 0) setPortsRefreshSec(Math.round(num));
        }
      } catch {
        // ignore storage errors
      }

      const apiBase = resolveApiBase(storedApi);
      void getAuthHeaders()
        .then((authHeaders) =>
          tracedFetch(
            `${apiBase}/settings`,
            {
              signal: controller.signal,
              cache: 'no-store',
              headers: authHeaders,
            },
            'settings',
          ),
        )
        .then((res) => (res.ok ? (res.json() as Promise<AppSettings>) : null))
        .then((remote) => {
          if (!remote || cancelled) return;
          setThemeMode(remote.themeMode);
          applyScheme(remote.themeMode);
          document.documentElement.dataset.appAccent =
            remote.appAccents.ports ?? DEFAULT_ACCENT;
          setPortsRefreshSec(remote.portsRefreshSec);
          try {
            if (remote.themeMode === 'system') {
              localStorage.removeItem(STORAGE_THEME);
            } else {
              localStorage.setItem(STORAGE_THEME, remote.themeMode);
            }
            localStorage.setItem(STORAGE_ACCENTS, JSON.stringify(remote.appAccents));
            localStorage.setItem(
              STORAGE_PORTS_REFRESH,
              String(remote.portsRefreshSec),
            );
          } catch {
            // ignore storage errors
          }
        })
        .catch(() => {});
    });

    return () => {
      cancelled = true;
      controller.abort();
      mq.removeEventListener('change', syncSystem);
    };
  }, []);

  const effectiveTheme = themeMode === 'system' ? systemScheme : themeMode;

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = effectiveTheme === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    applyScheme(next);
    try {
      localStorage.setItem(STORAGE_THEME, next);
    } catch {
      // ignore
    }
    pushRemoteSettings(resolveApiBase(apiBaseUrl), { themeMode: next });
  }, [apiBaseUrl, effectiveTheme]);

  return (
    <AppSettingsContext.Provider
      value={{ effectiveTheme, toggleTheme, apiBaseUrl, portsRefreshSec }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
