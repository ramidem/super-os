import { getAuthHeaders, tracedFetch } from '@super-os/ui';
import type {
  BriefResponse,
  CreateTaskInput,
  MetricsResponse,
  TaskAction,
  TaskEntity,
  TaskStateFilter,
} from '@super-os/contracts';

export async function fetchMetrics(
  apiBase: string,
  signal?: AbortSignal,
): Promise<MetricsResponse> {
  const res = await tracedFetch(
    `${apiBase}/metrics`,
    {
      signal,
      cache: 'no-store',
      headers: await getAuthHeaders(),
    },
    'tasks',
  );
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as MetricsResponse;
}

export async function fetchBriefFocus(
  apiBase: string,
  signal?: AbortSignal,
): Promise<string[]> {
  try {
    const res = await tracedFetch(
      `${apiBase}/brief`,
      {
        signal,
        cache: 'no-store',
        headers: await getAuthHeaders(),
      },
      'tasks',
    );
    if (!res.ok) return [];
    const data = (await res.json()) as BriefResponse;
    return Array.isArray(data.focus) ? data.focus : [];
  } catch {
    return [];
  }
}

export async function fetchTasks(
  apiBase: string,
  state: TaskStateFilter,
  signal?: AbortSignal,
): Promise<TaskEntity[]> {
  const res = await tracedFetch(
    `${apiBase}/tasks?state=${state}`,
    {
      signal,
      cache: 'no-store',
      headers: await getAuthHeaders(),
    },
    'tasks',
  );
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as TaskEntity[];
}

export async function createTask(
  apiBase: string,
  input: CreateTaskInput,
): Promise<TaskEntity> {
  const res = await tracedFetch(
    `${apiBase}/tasks`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(await getAuthHeaders()) },
      body: JSON.stringify(input),
    },
    'tasks',
  );
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as TaskEntity;
}

export async function actOnTask(
  apiBase: string,
  id: string,
  action: TaskAction,
): Promise<TaskEntity> {
  const res = await tracedFetch(
    `${apiBase}/tasks/${encodeURIComponent(id)}/${action}`,
    {
      method: 'POST',
      headers: await getAuthHeaders(),
    },
    'tasks',
  );
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as TaskEntity;
}
