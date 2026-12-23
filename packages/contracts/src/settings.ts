export type AppThemeMode = 'system' | 'light' | 'dark';
export type AppAccentColor =
  | 'yellow'
  | 'green'
  | 'cyan'
  | 'pink'
  | 'orange'
  | 'purple';
export type SuperAppId = 'os' | 'ports' | 'tasks' | 'design';

export interface AppSettings {
  themeMode: AppThemeMode;
  appAccents: Record<SuperAppId, AppAccentColor>;
  portsRefreshSec: number;
  updatedAt?: string;
}

export interface UpdateAppSettingsInput {
  themeMode?: AppThemeMode;
  appAccents?: Partial<Record<SuperAppId, AppAccentColor>>;
  portsRefreshSec?: number;
}
