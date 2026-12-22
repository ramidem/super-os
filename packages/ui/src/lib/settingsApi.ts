import type { AppSettings, UpdateAppSettingsInput } from '@super-os/contracts';
import { apiFetchJson } from './query';

export function fetchSettings(
  apiBase: string,
  signal?: AbortSignal,
): Promise<AppSettings> {
  return apiFetchJson<AppSettings>(
    `${apiBase}/settings`,
    { signal, cache: 'no-store' },
    'settings',
  );
}

export function updateSettings(
  apiBase: string,
  patch: UpdateAppSettingsInput,
): Promise<AppSettings> {
  return apiFetchJson<AppSettings>(
    `${apiBase}/settings`,
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
    'settings',
  );
}
