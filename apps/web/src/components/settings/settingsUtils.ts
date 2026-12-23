export type AppId = "web" | "design";
export type ThemeMode = "system" | "light" | "dark";
export type AccentColor = "yellow" | "green" | "cyan" | "pink" | "orange" | "purple";

export const ACCENT_OPTIONS: Array<{
  id: AccentColor;
  label: string;
  swatch: string;
}> = [
  { id: "yellow", label: "Yellow", swatch: "#ffcc00" },
  { id: "green", label: "Green", swatch: "#28cd41" },
  { id: "cyan", label: "Cyan", swatch: "#00c7be" },
  { id: "pink", label: "Pink", swatch: "#fa114f" },
  { id: "orange", label: "Orange", swatch: "#ff9500" },
  { id: "purple", label: "Purple", swatch: "#af52de" },
];

export const DEFAULT_APP_ACCENTS: Record<AppId, AccentColor> = {
  web: "yellow",
  design: "purple",
};

export const STORAGE_THEME = "super-os-theme";
export const STORAGE_ACCENTS = "super-os-app-accents";
export const STORAGE_API_URL = "super-os-api-url";

export function appIdFromPathname(pathname: string | null): AppId {
  if (!pathname) return "web";
  if (pathname.startsWith("/design")) return "design";
  return "web";
}

export function getSystemScheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyScheme(mode: ThemeMode) {
  const stored = mode === "system" ? null : mode;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", stored ?? "light dark");
  if (stored) {
    document.documentElement.dataset.theme = stored;
  } else {
    delete document.documentElement.dataset.theme;
  }
}
