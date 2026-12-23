"use client";

import { useSyncExternalStore } from "react";
import { computeTaskHealth } from "../reports/taskMetricsUtils";
import type { GtdTask } from "./staticTasks";
import { TAB_EVENT } from "./useTabNavigation";

export const TRIAGE_FILTERS = {
  overdue: { label: "Overdue", list: "overdueTasks" },
  stuck: { label: "Stuck", list: "stuckTasks" },
  stale: { label: "Stale waiting", list: "staleWaitingTasks" },
  stalled: { label: "Stalled collections", list: "stalledProjects" },
} as const;

export type TriageFilter = keyof typeof TRIAGE_FILTERS;

function readFilter(): TriageFilter | null {
  const param = new URLSearchParams(window.location.search).get("filter");
  return param && param in TRIAGE_FILTERS ? (param as TriageFilter) : null;
}

// Changing tabs rewrites the URL and fires this event, which drops the filter.
function subscribe(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  window.addEventListener(TAB_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(TAB_EVENT, callback);
  };
}

export function useTriageFilter(tasks: GtdTask[]) {
  const filter = useSyncExternalStore(subscribe, readFilter, () => null);
  if (!filter) return null;
  const { label, list } = TRIAGE_FILTERS[filter];
  const ids = new Set(computeTaskHealth(tasks)[list].map((t) => t.id));
  return { label, tasks: tasks.filter((t) => ids.has(t.id)) };
}
