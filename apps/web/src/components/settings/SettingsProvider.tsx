"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { applyDynamicFavicon } from "./favicon";
import {
  loadRemoteSettings,
  pushRemoteSettings,
  readStoredApiUrl,
  readStoredSettings,
  resolveApiBase,
  writeStoredAccents,
  writeStoredApiUrl,
  writeStoredTheme,
} from "./settingsStorage";
import {
  ACCENT_OPTIONS,
  DEFAULT_APP_ACCENTS,
  appIdFromPathname,
  applyScheme,
  getSystemScheme,
  type AccentColor,
  type AppId,
  type ThemeMode,
} from "./settingsUtils";

export { ACCENT_OPTIONS, DEFAULT_APP_ACCENTS };
export type { AccentColor, AppId, ThemeMode };

interface SettingsContextValue {
  activeAppId: AppId;
  themeMode: ThemeMode;
  effectiveTheme: "light" | "dark";
  appAccents: Record<AppId, AccentColor>;
  apiBaseUrl: string;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  setAppAccent: (appId: AppId, color: AccentColor) => void;
  setApiBaseUrl: (url: string) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeAppId = appIdFromPathname(pathname);

  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [effectiveTheme, setEffectiveTheme] = useState<"light" | "dark">("light");
  const [appAccents, setAppAccents] = useState<Record<AppId, AccentColor>>(DEFAULT_APP_ACCENTS);
  const [apiBaseUrl, setApiBaseUrlState] = useState("");

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const syncFromStorage = () => {
      const stored = readStoredSettings();
      setThemeModeState(stored.themeMode);
      applyScheme(stored.themeMode);
      setEffectiveTheme(
        stored.themeMode === "system" ? (media.matches ? "dark" : "light") : stored.themeMode,
      );
      setAppAccents(stored.appAccents);
      if (stored.apiBaseUrl) setApiBaseUrlState(stored.apiBaseUrl);
    };

    syncFromStorage();
    const controller = new AbortController();
    void loadRemoteSettings(resolveApiBase(readStoredApiUrl()), controller.signal).then(
      (remote) => {
        if (!remote) return;
        setThemeModeState(remote.themeMode);
        applyScheme(remote.themeMode);
        setEffectiveTheme(remote.themeMode === "system" ? getSystemScheme() : remote.themeMode);
        setAppAccents(remote.appAccents);
      },
    );

    const onMediaChange = () => {
      setThemeModeState((mode) => {
        if (mode === "system") {
          setEffectiveTheme(media.matches ? "dark" : "light");
        }
        return mode;
      });
    };

    media.addEventListener("change", onMediaChange);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      media.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, []);

  useEffect(() => {
    const accent = appAccents[activeAppId];
    document.documentElement.dataset.appAccent = accent;
    const swatch = ACCENT_OPTIONS.find((o) => o.id === accent)?.swatch ?? "#ffcc00";
    applyDynamicFavicon(activeAppId, swatch);
  }, [activeAppId, appAccents]);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      setThemeModeState(mode);
      applyScheme(mode);
      setEffectiveTheme(mode === "system" ? getSystemScheme() : mode);
      writeStoredTheme(mode);
      pushRemoteSettings(resolveApiBase(apiBaseUrl), { themeMode: mode });
    },
    [apiBaseUrl],
  );

  const toggleTheme = useCallback(() => {
    const target: "light" | "dark" = effectiveTheme === "dark" ? "light" : "dark";
    const nextMode: ThemeMode = target === getSystemScheme() ? "system" : target;
    setThemeMode(nextMode);
  }, [effectiveTheme, setThemeMode]);

  const setAppAccent = useCallback(
    (appId: AppId, color: AccentColor) => {
      setAppAccents((prev) => {
        const next = { ...prev, [appId]: color };
        writeStoredAccents(next);
        pushRemoteSettings(resolveApiBase(apiBaseUrl), { appAccents: next });
        return next;
      });
    },
    [apiBaseUrl],
  );

  const setApiBaseUrl = useCallback((url: string) => {
    const trimmed = url.trim();
    setApiBaseUrlState(trimmed);
    writeStoredApiUrl(trimmed);
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      activeAppId,
      themeMode,
      effectiveTheme,
      appAccents,
      apiBaseUrl,
      setThemeMode,
      toggleTheme,
      setAppAccent,
      setApiBaseUrl,
    }),
    [
      activeAppId,
      themeMode,
      effectiveTheme,
      appAccents,
      apiBaseUrl,
      setThemeMode,
      toggleTheme,
      setAppAccent,
      setApiBaseUrl,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }
  return ctx;
}
