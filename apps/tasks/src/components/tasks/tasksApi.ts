import { getAuthHeaders } from '@super-os/ui';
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
  const res = await fetch(`${apiBase}/metrics`, {
    signal,
    cache: 'no-store',
    credentials: 'include',
    headers: await getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as MetricsResponse;
}

export async function fetchBriefFocus(
  apiBase: string,
  signal?: AbortSignal,
): Promise<string[]> {
  try {
    const res = await fetch(`${apiBase}/brief`, {
      signal,
      cache: 'no-store',
      credentials: 'include',
      headers: await getAuthHeaders(),
    });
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
  const res = await fetch(`${apiBase}/tasks?state=${state}`, {
    signal,
    cache: 'no-store',
    credentials: 'include',
    headers: await getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as TaskEntity[];
}

export async function createTask(
  apiBase: string,
  input: CreateTaskInput,
): Promise<TaskEntity> {
  const res = await fetch(`${apiBase}/tasks`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json', ...(await getAuthHeaders()) },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as TaskEntity;
}

export async function actOnTask(
  apiBase: string,
  id: string,
  action: TaskAction,
): Promise<TaskEntity> {
  const res = await fetch(
    `${apiBase}/tasks/${encodeURIComponent(id)}/${action}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: await getAuthHeaders(),
    },
  );
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as TaskEntity;
}
