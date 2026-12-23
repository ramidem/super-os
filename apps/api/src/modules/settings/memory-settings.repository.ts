import { Injectable } from "@nestjs/common";
import type { SettingsRepository } from "./settings.repository";

@Injectable()
export class MemorySettingsRepository implements SettingsRepository {
  private readonly store = new Map<string, Record<string, unknown>>();

  async getByUser(userId: string): Promise<Record<string, unknown> | null> {
    const found = this.store.get(userId);
    return found ? structuredClone(found) : null;
  }

  async saveByUser(userId: string, data: Record<string, unknown>): Promise<void> {
    this.store.set(userId, structuredClone(data));
  }
}
