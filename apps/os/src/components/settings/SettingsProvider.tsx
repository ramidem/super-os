'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';
import { getAuthHeaders } from '@super-os/ui';
import type { AppSettings, UpdateAppSettingsInput } from '@super-os/contracts';
import { applyDynamicFavicon } from './favicon';
import {
  ACCENT_OPTIONS,
  DEFAULT_APP_ACCENTS,
  STORAGE_ACCENTS,
  STORAGE_API_URL,
  STORAGE_MCP_TOKEN,
  STORAGE_PORTS_REFRESH,
  STORAGE_THEME,
  appIdFromPathname,
  applyScheme,
  getSystemScheme,
  type AccentColor,
  type AppId,
  type ThemeMode,
} from './settingsUtils';

export { ACCENT_OPTIONS, DEFAULT_APP_ACCENTS };
export type { AccentColor, AppId, ThemeMode };

interface SettingsContextValue {
  activeAppId: AppId;
  themeMode: ThemeMode;
  effectiveTheme: 'light' | 'dark';
  appAccents: Record<AppId, AccentColor>;
  apiBaseUrl: string;
  mcpApiToken: string;
  portsRefreshSec: number;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  setAppAccent: (appId: AppId, color: AccentColor) => void;
  setApiBaseUrl: (url: string) => void;
  setMcpApiToken: (token: string) => void;
  setPortsRefreshSec: (sec: number) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

function resolveApiBase(override: string): string {
  return (override.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
}

function pushRemoteSettings(apiBase: string, patch: UpdateAppSettingsInput) {
  void getAuthHeaders()
    .then((authHeaders) =>
      fetch(`${apiBase}/settings`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json', ...authHeaders },
        body: JSON.stringify(patch),
      }),
    )
    .catch(() => {});
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeAppId = appIdFromPathname(pathname);

  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [effectiveTheme, setEffectiveTheme] = useState<'light' | 'dark'>(
    'light',
  );
  const [appAccents, setAppAccents] = useState<Record<AppId, AccentColor>>(
    DEFAULT_APP_ACCENTS,
  );
  const [apiBaseUrl, setApiBaseUrlState] = useState('');
  const [mcpApiToken, setMcpApiTokenState] = useState('');
  const [portsRefreshSec, setPortsRefreshSecState] = useState(600);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const syncFromStorage = () => {
      try {
        const storedTheme = localStorage.getItem(STORAGE_THEME);
        const nextMode: ThemeMode =
          storedTheme === 'light' || storedTheme === 'dark'
            ? storedTheme
            : 'system';
        setThemeModeState(nextMode);
        applyScheme(nextMode);
        setEffectiveTheme(
          nextMode === 'system' ? (media.matches ? 'dark' : 'light') : nextMode,
        );

        const rawAccents = localStorage.getItem(STORAGE_ACCENTS);
        if (rawAccents) {
          const parsed = JSON.parse(rawAccents) as Partial<
            Record<AppId, AccentColor>
          >;
          const valid = new Set(ACCENT_OPTIONS.map((o) => o.id));
          setAppAccents({
            os:
              parsed.os && valid.has(parsed.os)
                ? parsed.os
                : DEFAULT_APP_ACCENTS.os,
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
          });
        }

        const storedApiUrl = localStorage.getItem(STORAGE_API_URL);
        if (typeof storedApiUrl === 'string') setApiBaseUrlState(storedApiUrl);

        const storedToken = localStorage.getItem(STORAGE_MCP_TOKEN);
        if (typeof storedToken === 'string') setMcpApiTokenState(storedToken);

        const storedRefresh = localStorage.getItem(STORAGE_PORTS_REFRESH);
        if (storedRefresh !== null) {
          const num = Number(storedRefresh);
          if ([0, 60, 300, 600, 900, 1800, 3600].includes(num)) {
            setPortsRefreshSecState(num);
          }
        }
      } catch {
        // Ignore storage errors in restricted contexts.
      }
    };

    syncFromStorage();
    const controller = new AbortController();
    let storedApi = "";
    try {
      storedApi = localStorage.getItem(STORAGE_API_URL) ?? "";
    } catch {
      // Ignore storage errors.
    }
    void getAuthHeaders()
      .then((authHeaders) =>
        fetch(`${resolveApiBase(storedApi)}/settings`, {
          signal: controller.signal,
          cache: 'no-store',
          headers: authHeaders,
        }),
      )
      .then((res) => (res.ok ? (res.json() as Promise<AppSettings>) : null))
      .then((remote) => {
        if (!remote) return;
        setThemeModeState(remote.themeMode);
        applyScheme(remote.themeMode);
        setEffectiveTheme(
          remote.themeMode === "system" ? getSystemScheme() : remote.themeMode,
        );
        setAppAccents(remote.appAccents);
        setPortsRefreshSecState(remote.portsRefreshSec);
        try {
          if (remote.themeMode === "system") {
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
          // Ignore storage errors.
        }
      })
      .catch(() => {});
    const onMediaChange = () => {
      setThemeModeState((mode) => {
        if (mode === 'system') {
          setEffectiveTheme(media.matches ? 'dark' : 'light');
        }
        return mode;
      });
    };

    media.addEventListener('change', onMediaChange);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      media.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  useEffect(() => {
    const accent = appAccents[activeAppId];
    document.documentElement.dataset.appAccent = accent;
    const swatch =
      ACCENT_OPTIONS.find((o) => o.id === accent)?.swatch ?? '#ffcc00';
    applyDynamicFavicon(activeAppId, swatch);
  }, [activeAppId, appAccents]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    applyScheme(mode);
    setEffectiveTheme(mode === 'system' ? getSystemScheme() : mode);
    try {
      if (mode === 'system') {
        localStorage.removeItem(STORAGE_THEME);
      } else {
        localStorage.setItem(STORAGE_THEME, mode);
      }
    } catch {
      // Ignore storage errors.
    }
    pushRemoteSettings(resolveApiBase(apiBaseUrl), { themeMode: mode });
  }, [apiBaseUrl]);

  const toggleTheme = useCallback(() => {
    const target: 'light' | 'dark' =
      effectiveTheme === 'dark' ? 'light' : 'dark';
    const nextMode: ThemeMode =
      target === getSystemScheme() ? 'system' : target;
    setThemeMode(nextMode);
  }, [effectiveTheme, setThemeMode]);

  const setAppAccent = useCallback((appId: AppId, color: AccentColor) => {
    setAppAccents((prev) => {
      const next = { ...prev, [appId]: color };
      try {
        localStorage.setItem(STORAGE_ACCENTS, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      pushRemoteSettings(resolveApiBase(apiBaseUrl), { appAccents: next });
      return next;
    });
  }, [apiBaseUrl]);

  const setApiBaseUrl = useCallback((url: string) => {
    const trimmed = url.trim();
    setApiBaseUrlState(trimmed);
    try {
      if (trimmed) {
        localStorage.setItem(STORAGE_API_URL, trimmed);
      } else {
        localStorage.removeItem(STORAGE_API_URL);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const setMcpApiToken = useCallback((token: string) => {
    const trimmed = token.trim();
    setMcpApiTokenState(trimmed);
    try {
      if (trimmed) {
        localStorage.setItem(STORAGE_MCP_TOKEN, trimmed);
      } else {
        localStorage.removeItem(STORAGE_MCP_TOKEN);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const setPortsRefreshSec = useCallback((sec: number) => {
    setPortsRefreshSecState(sec);
    try {
      localStorage.setItem(STORAGE_PORTS_REFRESH, String(sec));
    } catch {
      // Ignore storage errors.
    }
    pushRemoteSettings(resolveApiBase(apiBaseUrl), { portsRefreshSec: sec });
  }, [apiBaseUrl]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      activeAppId,
      themeMode,
      effectiveTheme,
      appAccents,
      apiBaseUrl,
      mcpApiToken,
      portsRefreshSec,
      setThemeMode,
      toggleTheme,
      setAppAccent,
      setApiBaseUrl,
      setMcpApiToken,
      setPortsRefreshSec,
    }),
    [
      activeAppId,
      themeMode,
      effectiveTheme,
      appAccents,
      apiBaseUrl,
      mcpApiToken,
      portsRefreshSec,
      setThemeMode,
      toggleTheme,
      setAppAccent,
      setApiBaseUrl,
      setMcpApiToken,
      setPortsRefreshSec,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}
