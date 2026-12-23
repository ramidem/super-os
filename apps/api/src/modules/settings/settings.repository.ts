export interface SettingsRepository {
  getByUser(userId: string): Promise<Record<string, unknown> | null>;
  saveByUser(userId: string, data: Record<string, unknown>): Promise<void>;
}
