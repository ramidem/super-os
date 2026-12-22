import { apiFetchJson } from '@super-os/ui';
import type {
  BriefResponse,
  CreateTaskInput,
  MetricsResponse,
  TaskAction,
  TaskEntity,
  TaskStateFilter,
} from '@super-os/contracts';

export function fetchMetrics(
  apiBase: string,
  signal?: AbortSignal,
): Promise<MetricsResponse> {
  return apiFetchJson<MetricsResponse>(
    `${apiBase}/metrics`,
    { signal, cache: 'no-store' },
    'tasks',
  );
}

export async function fetchBriefFocus(
  apiBase: string,
  signal?: AbortSignal,
): Promise<string[]> {
  try {
    const data = await apiFetchJson<BriefResponse>(
      `${apiBase}/brief`,
      { signal, cache: 'no-store' },
      'tasks',
    );
    return Array.isArray(data.focus) ? data.focus : [];
  } catch {
    return [];
  }
}

export function fetchTasks(
  apiBase: string,
  state: TaskStateFilter,
  signal?: AbortSignal,
): Promise<TaskEntity[]> {
  return apiFetchJson<TaskEntity[]>(
    `${apiBase}/tasks?state=${state}`,
    { signal, cache: 'no-store' },
    'tasks',
  );
}

export function createTask(
  apiBase: string,
  input: CreateTaskInput,
): Promise<TaskEntity> {
  return apiFetchJson<TaskEntity>(
    `${apiBase}/tasks`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    'tasks',
  );
}

export function actOnTask(
  apiBase: string,
  id: string,
  action: TaskAction,
): Promise<TaskEntity> {
  return apiFetchJson<TaskEntity>(
    `${apiBase}/tasks/${encodeURIComponent(id)}/${action}`,
    { method: 'POST' },
    'tasks',
  );
}
