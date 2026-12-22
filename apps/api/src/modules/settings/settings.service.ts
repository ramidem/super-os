import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import type {
  AppAccentColor,
  AppSettings,
  AppThemeMode,
  SuperAppId,
  UpdateAppSettingsInput,
} from '@super-os/contracts';
import { TASK_REPOSITORY } from '../../database/tokens';
import type { TaskRepository } from '../tasks/task.repository';

const VALID_THEMES = new Set<AppThemeMode>(['system', 'light', 'dark']);
const VALID_ACCENTS = new Set<AppAccentColor>([
  'yellow',
  'green',
  'cyan',
  'pink',
  'orange',
  'purple',
]);
const APP_IDS: SuperAppId[] = ['os', 'ports', 'tasks', 'design'];
const DOC_NAME = 'app_settings';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  themeMode: 'system',
  appAccents: {
    os: 'yellow',
    ports: 'green',
    tasks: 'cyan',
    design: 'purple',
  },
  portsRefreshSec: 600,
};

@Injectable()
export class SettingsService {
  constructor(
    @Inject(TASK_REPOSITORY) private readonly store: TaskRepository,
  ) {}

  async get(): Promise<AppSettings> {
    const raw = await this.store.getDoc(DOC_NAME);
    const themeMode =
      typeof raw.themeMode === 'string' &&
      VALID_THEMES.has(raw.themeMode as AppThemeMode)
        ? (raw.themeMode as AppThemeMode)
        : DEFAULT_APP_SETTINGS.themeMode;

    const rawAccents =
      (raw.appAccents as Partial<Record<SuperAppId, string>> | undefined) ?? {};
    const appAccents = { ...DEFAULT_APP_SETTINGS.appAccents };
    for (const id of APP_IDS) {
      const candidate = rawAccents[id];
      if (candidate && VALID_ACCENTS.has(candidate as AppAccentColor)) {
        appAccents[id] = candidate as AppAccentColor;
      }
    }

    const portsRefreshSec =
      typeof raw.portsRefreshSec === 'number' &&
      Number.isFinite(raw.portsRefreshSec) &&
      raw.portsRefreshSec >= 0
        ? Math.round(raw.portsRefreshSec)
        : DEFAULT_APP_SETTINGS.portsRefreshSec;

    return {
      themeMode,
      appAccents,
      portsRefreshSec,
      ...(typeof raw.updatedAt === 'string' ? { updatedAt: raw.updatedAt } : {}),
    };
  }

  async update(input: UpdateAppSettingsInput): Promise<AppSettings> {
    const current = await this.get();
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

    let portsRefreshSec = current.portsRefreshSec;
    if (input.portsRefreshSec !== undefined) {
      if (
        typeof input.portsRefreshSec !== 'number' ||
        !Number.isFinite(input.portsRefreshSec) ||
        input.portsRefreshSec < 0
      ) {
        throw new BadRequestException('portsRefreshSec must be a non-negative number');
      }
      portsRefreshSec = Math.round(input.portsRefreshSec);
    }

    const next: AppSettings = {
      themeMode,
      appAccents,
      portsRefreshSec,
      updatedAt: new Date().toISOString(),
    };
    await this.store.putDoc(DOC_NAME, next as unknown as Record<string, unknown>);
    return next;
  }
}
