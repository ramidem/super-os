import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import type {
  AppAccentColor,
  AppSettings,
  AppThemeMode,
  SuperAppId,
  UpdateAppSettingsInput,
} from "@super-os/contracts";
import { SETTINGS_REPOSITORY } from "../../database/tokens";
import type { SettingsRepository } from "./settings.repository";

const VALID_THEMES = new Set<AppThemeMode>(["system", "light", "dark"]);
const VALID_ACCENTS = new Set<AppAccentColor>([
  "yellow",
  "green",
  "cyan",
  "pink",
  "orange",
  "purple",
]);
const APP_IDS: SuperAppId[] = ["web", "design"];

export const DEFAULT_APP_SETTINGS: AppSettings = {
  userId: "owner",
  themeMode: "system",
  appAccents: {
    web: "yellow",
    design: "purple",
  },
};

@Injectable()
export class SettingsService {
  constructor(@Inject(SETTINGS_REPOSITORY) private readonly store: SettingsRepository) {}

  async get(userId = "owner"): Promise<AppSettings> {
    const raw = (await this.store.getByUser(userId)) ?? {};
    const themeMode =
      typeof raw.themeMode === "string" && VALID_THEMES.has(raw.themeMode as AppThemeMode)
        ? (raw.themeMode as AppThemeMode)
        : DEFAULT_APP_SETTINGS.themeMode;

    const rawAccents = (raw.appAccents as Partial<Record<SuperAppId, string>> | undefined) ?? {};
    const appAccents = { ...DEFAULT_APP_SETTINGS.appAccents };
    for (const id of APP_IDS) {
      const candidate = rawAccents[id];
      if (candidate && VALID_ACCENTS.has(candidate as AppAccentColor)) {
        appAccents[id] = candidate as AppAccentColor;
      }
    }

    return {
      userId,
      themeMode,
      appAccents,
      ...(typeof raw.updatedAt === "string" ? { updatedAt: raw.updatedAt } : {}),
    };
  }

  async update(input: UpdateAppSettingsInput, userId = "owner"): Promise<AppSettings> {
    const current = await this.get(userId);
    let themeMode = current.themeMode;
    if (input.themeMode !== undefined) {
      if (!VALID_THEMES.has(input.themeMode)) {
        throw new BadRequestException(`Invalid themeMode: ${input.themeMode}`);
      }
      themeMode = input.themeMode;
    }

    const appAccents = { ...current.appAccents };
    if (input.appAccents) {
      for (const id of APP_IDS) {
        const next = input.appAccents[id];
        if (next !== undefined) {
          if (!VALID_ACCENTS.has(next)) {
            throw new BadRequestException(`Invalid accent for ${id}: ${next}`);
          }
          appAccents[id] = next;
        }
      }
    }

    const next: AppSettings = {
      userId,
      themeMode,
      appAccents,
      updatedAt: new Date().toISOString(),
    };
    await this.store.saveByUser(userId, next as unknown as Record<string, unknown>);
    return next;
  }
}
