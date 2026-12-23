import type { EntryEntity, TaskEntry } from "@super-os/contracts";
import type { BadgeTone, SegmentedOption } from "@super-os/ui";

export type TasksTab = "now" | "week" | "month" | "priorities" | "archive";

export const TASKS_TABS: SegmentedOption<TasksTab>[] = [
  { value: "now", label: "Now" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "priorities", label: "Priorities" },
  { value: "archive", label: "Archive" },
];

export const EMPTY_STATE_COPY: Record<TasksTab, { title: string; description: string }> = {
  now: {
    title: "All caught up",
    description: "No P0, due today, or focus tasks right now.",
  },
  week: {
    title: "Clear week",
    description: "No open tasks due this week.",
  },
  month: {
    title: "Clear month",
    description: "No open tasks due this month.",
  },
  priorities: {
    title: "No open tasks",
    description: "Add a task above to start prioritizing.",
  },
  archive: {
    title: "Archive is empty",
    description: "Completed, dropped, and deleted tasks will show up here.",
  },
};

export function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatRelativeDue(due: string, now: Date = new Date()): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(due);
  if (!match) return due;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const targetUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((targetUtc - todayUtc) / 86_400_000);

  if (Math.abs(diffDays) <= 6) {
    return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(diffDays, "day");
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    ...(year !== now.getFullYear() ? { year: "numeric" } : {}),
  }).format(new Date(year, month - 1, day));
}

export function getTaskSummaryCounts(
  entries: EntryEntity[],
  now: Date = new Date(),
): { open: number; doneToday: number } {
  const todayIso = toLocalIsoDate(now);
  let open = 0;
  let doneToday = 0;
  for (const entry of entries) {
    if (entry.type !== "task") continue;
    if (entry.status === "open") open += 1;
    else if (entry.status === "done" && entry.completedAt?.startsWith(todayIso)) {
      doneToday += 1;
    }
  }
  return { open, doneToday };
}

function getWeekBounds(today: Date): { start: string; end: string } {
  const dayOfWeek = today.getDay() || 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    start: toLocalIsoDate(monday),
    end: toLocalIsoDate(sunday),
  };
}

export function filterTasksByTab(
  entries: EntryEntity[],
  tab: TasksTab,
  focusItems: string[] = [],
  now: Date = new Date(),
): TaskEntry[] {
  const tasks = entries.filter((e): e is TaskEntry => e.type === "task");
  if (tab === "archive") {
    return tasks.filter((task) => task.status !== "open");
  }

  const open = tasks.filter((task) => task.status === "open");
  if (tab === "priorities") return open;

  const todayIso = toLocalIsoDate(now);
  if (tab === "now") {
    const focusSet = new Set(focusItems.map((item) => item.trim().toLowerCase()).filter(Boolean));
    return open.filter((task) => {
      if (task.priority === "P0") return true;
      if (task.due && task.due <= todayIso) return true;
      return focusSet.has(task.title.trim().toLowerCase());
    });
  }

  if (tab === "week") {
    const { start, end } = getWeekBounds(now);
    return open.filter((task) => Boolean(task.due && task.due >= start && task.due <= end));
  }

  const monthPrefix = todayIso.slice(0, 7);
  return open.filter((task) => Boolean(task.due?.startsWith(monthPrefix)));
}

export function getArchiveStatusMeta(status: string): {
  label: string;
  tone: BadgeTone;
} {
  if (status === "done") return { label: "Completed", tone: "exercise" };
  if (status === "dropped") return { label: "Dropped", tone: "move" };
  if (!status) return { label: "Archived", tone: "muted" };
  return {
    label: status.charAt(0).toUpperCase() + status.slice(1),
    tone: "muted",
  };
}
