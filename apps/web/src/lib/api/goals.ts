import { apiFetchJson } from "@super-os/ui";
import type { CreateGoalInput, GoalEntity, GoalReport } from "@super-os/contracts";

export function fetchGoals(
  apiBase: string,
  today: string,
  signal?: AbortSignal,
): Promise<GoalReport[]> {
  const offset = String(new Date().getTimezoneOffset());
  const qs = new URLSearchParams({ today, offset });
  return apiFetchJson<GoalReport[]>(`${apiBase}/goals?${qs}`, { signal, cache: "no-store" }, "web");
}

export function createGoal(apiBase: string, input: CreateGoalInput): Promise<GoalEntity> {
  return apiFetchJson<GoalEntity>(
    `${apiBase}/goals`,
    { method: "POST", body: JSON.stringify(input) },
    "web",
  );
}

export function updateGoal(
  apiBase: string,
  id: string,
  input: CreateGoalInput,
): Promise<GoalEntity> {
  return apiFetchJson<GoalEntity>(
    `${apiBase}/goals/${encodeURIComponent(id)}`,
    { method: "PUT", body: JSON.stringify(input) },
    "web",
  );
}

export function deleteGoal(apiBase: string, id: string): Promise<{ deleted: true }> {
  return apiFetchJson<{ deleted: true }>(
    `${apiBase}/goals/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    "web",
  );
}
