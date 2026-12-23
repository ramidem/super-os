export type AppThemeMode = "system" | "light" | "dark";
export type AppAccentColor = "yellow" | "green" | "cyan" | "pink" | "orange" | "purple";
export type SuperAppId = "web" | "design";

export interface AppSettings {
  userId: string;
  themeMode: AppThemeMode;
  appAccents: Record<SuperAppId, AppAccentColor>;
  updatedAt?: string;
}

export interface UpdateAppSettingsInput {
  themeMode?: AppThemeMode;
  appAccents?: Partial<Record<SuperAppId, AppAccentColor>>;
}
