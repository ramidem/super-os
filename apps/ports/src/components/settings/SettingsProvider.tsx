'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_THEME = 'super-os-theme';
const STORAGE_ACCENTS = 'super-os-app-accents';
const STORAGE_API_URL = 'super-os-api-url';
const STORAGE_PORTS_REFRESH = 'super-os-ports-refresh-sec';
const DEFAULT_ACCENT = 'green';
const DEFAULT_REFRESH_SEC = 600;

type ThemeMode = 'system' | 'light' | 'dark';

interface PortsSettingsContextValue {
  effectiveTheme: 'light' | 'dark';
  toggleTheme: () => void;
  apiBaseUrl: string;
  portsRefreshSec: number;
}

const PortsSettingsContext = createContext<PortsSettingsContextValue | null>(null);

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
    queueMicrotask(() => {
      if (cancelled) return;
      syncSystem();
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
        const savedApi = localStorage.getItem(STORAGE_API_URL);
        if (savedApi) setApiBaseUrl(savedApi);
        const savedRefresh = localStorage.getItem(STORAGE_PORTS_REFRESH);
        if (savedRefresh !== null) {
          const num = Number(savedRefresh);
          if (Number.isFinite(num) && num >= 0) setPortsRefreshSec(Math.round(num));
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      cancelled = true;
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
  }, [effectiveTheme]);

  return (
    <PortsSettingsContext.Provider
      value={{ effectiveTheme, toggleTheme, apiBaseUrl, portsRefreshSec }}
    >
      {children}
    </PortsSettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(PortsSettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
