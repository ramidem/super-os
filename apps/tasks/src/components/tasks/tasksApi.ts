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
  const res = await fetch(`${apiBase}/metrics`, { signal, cache: 'no-store' });
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as MetricsResponse;
}

export async function fetchBriefFocus(
  apiBase: string,
  signal?: AbortSignal,
): Promise<string[]> {
  try {
    const res = await fetch(`${apiBase}/brief`, { signal, cache: 'no-store' });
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
    headers: { 'content-type': 'application/json' },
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
    { method: 'POST' },
  );
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as TaskEntity;
}
