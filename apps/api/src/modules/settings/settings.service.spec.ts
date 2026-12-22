import { BadRequestException } from '@nestjs/common';
import { MemoryTaskRepository } from '../tasks/memory-task.repository';
import { DEFAULT_APP_SETTINGS, SettingsService } from './settings.service';

describe('SettingsService', () => {
  it('returns defaults when unset and merges partial updates', async () => {
    const service = new SettingsService(new MemoryTaskRepository());
    expect(await service.get()).toEqual(DEFAULT_APP_SETTINGS);

    const updated = await service.update({
      themeMode: 'dark',
      appAccents: { ports: 'cyan' },
      portsRefreshSec: 120,
    });
    expect(updated.themeMode).toBe('dark');
    expect(updated.appAccents).toEqual({
      ...DEFAULT_APP_SETTINGS.appAccents,
      ports: 'cyan',
    });
    expect(updated.portsRefreshSec).toBe(120);
    expect(updated.updatedAt).toBeTruthy();

    const reloaded = await service.get();
    expect(reloaded.themeMode).toBe('dark');
    expect(reloaded.appAccents.ports).toBe('cyan');
    expect(reloaded.portsRefreshSec).toBe(120);
  });

  it('rejects invalid theme, accent, or refresh interval', async () => {
    const service = new SettingsService(new MemoryTaskRepository());
    await expect(
      service.update({ themeMode: 'sepia' as 'dark' }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.update({ appAccents: { os: 'neon' as 'yellow' } }),
    ).rejects.toThrow(BadRequestException);
    await expect(service.update({ portsRefreshSec: -5 })).rejects.toThrow(
      BadRequestException,
    );
  });
});
