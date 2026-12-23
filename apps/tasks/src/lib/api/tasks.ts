import { apiFetchJson } from '@super-os/ui';
import type {
  BriefResponse,
  CreateTaskInput,
  MetricsResponse,
  MigrateTaskInput,
  PutWeeklyReviewInput,
  TaskAction,
  TaskEntity,
  TaskStateFilter,
  UpdateTaskInput,
  WeeklyReviewEntity,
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

export async function fetchBrief(
  apiBase: string,
  signal?: AbortSignal,
): Promise<BriefResponse | null> {
  try {
    return await apiFetchJson<BriefResponse>(
      `${apiBase}/brief`,
      { signal, cache: 'no-store' },
      'tasks',
    );
  } catch {
    return null;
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

export function updateTask(
  apiBase: string,
  id: string,
  input: UpdateTaskInput,
): Promise<TaskEntity> {
  return apiFetchJson<TaskEntity>(
    `${apiBase}/tasks/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
    'tasks',
  );
}

export function migrateTask(
  apiBase: string,
  id: string,
  input?: MigrateTaskInput,
): Promise<TaskEntity> {
  return apiFetchJson<TaskEntity>(
    `${apiBase}/tasks/${encodeURIComponent(id)}/migrate`,
    {
      method: 'POST',
      body: JSON.stringify(input ?? {}),
    },
    'tasks',
  );
}

export function fetchReviews(
  apiBase: string,
  signal?: AbortSignal,
): Promise<WeeklyReviewEntity[]> {
  return apiFetchJson<WeeklyReviewEntity[]>(
    `${apiBase}/reviews`,
    { signal, cache: 'no-store' },
    'tasks',
  );
}

export function saveReview(
  apiBase: string,
  week: string,
  input: PutWeeklyReviewInput,
): Promise<WeeklyReviewEntity> {
  return apiFetchJson<WeeklyReviewEntity>(
    `${apiBase}/reviews/${encodeURIComponent(week)}`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
    'tasks',
  );
}
