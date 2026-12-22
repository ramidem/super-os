export type AppId = 'os' | 'ports' | 'tasks' | 'design';
export type ThemeMode = 'system' | 'light' | 'dark';
export type AccentColor =
  | 'yellow'
  | 'green'
  | 'cyan'
  | 'pink'
  | 'orange'
  | 'purple';

export const ACCENT_OPTIONS: Array<{
  id: AccentColor;
  label: string;
  swatch: string;
}> = [
  { id: 'yellow', label: 'Yellow', swatch: '#ffcc00' },
  { id: 'green', label: 'Green', swatch: '#28cd41' },
  { id: 'cyan', label: 'Cyan', swatch: '#00c7be' },
  { id: 'pink', label: 'Pink', swatch: '#fa114f' },
  { id: 'orange', label: 'Orange', swatch: '#ff9500' },
  { id: 'purple', label: 'Purple', swatch: '#af52de' },
];

export const DEFAULT_APP_ACCENTS: Record<AppId, AccentColor> = {
  os: 'yellow',
  ports: 'green',
  tasks: 'cyan',
  design: 'purple',
};

export const STORAGE_THEME = 'super-os-theme';
export const STORAGE_ACCENTS = 'super-os-app-accents';
export const STORAGE_API_URL = 'super-os-api-url';
export const STORAGE_MCP_TOKEN = 'super-os-mcp-token';
export const STORAGE_PORTS_REFRESH = 'super-os-ports-refresh-sec';

export function appIdFromPathname(pathname: string | null): AppId {
  if (!pathname) return 'os';
  if (pathname.startsWith('/ports')) return 'ports';
  if (pathname.startsWith('/design')) return 'design';
  return 'os';
}

export function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function applyScheme(mode: ThemeMode) {
  const stored = mode === 'system' ? null : mode;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', stored ?? 'light dark');
  if (stored) {
    document.documentElement.dataset.theme = stored;
  } else {
    delete document.documentElement.dataset.theme;
  }
}
