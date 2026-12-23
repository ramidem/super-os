import type { EntryEntity, TaskEntry } from "@super-os/contracts";

export interface FolderCount {
  folder: string;
  count: number;
  color: string;
}

export interface DailyFlowPoint {
  date: string;
  label: string;
  created: number;
  completed: number;
  dropped: number;
}

export interface TaskHealthSummary {
  totalTasks: number;
  openCount: number;
  doneCount: number;
  droppedCount: number;
  migratedCount: number;
  totalMoved: number;
  stuckTasks: TaskEntry[];
  overdueTasks: TaskEntry[];
  overdueOpenCount: number;
  staleWaitingTasks: TaskEntry[];
  stalledProjects: TaskEntry[];
  onTimeRate: number | null;
  onTimeDoneCount: number;
  dueDoneCount: number;
  donePct: number;
  migratedPct: number;
  droppedPct: number;
  doneRatePct: number;
  dropRatePct: number;
  todayDoneCount: number;
  todayTotalCount: number;
  todayProgressPct: number;
  folderCounts: FolderCount[];
  weeklyFlow: DailyFlowPoint[];
  netFlow7d: number;
  urgentMedianDays: number | null;
  normalMedianDays: number | null;
}

const FOLDER_COLORS: Record<string, string> = {
  Inbox: "var(--so-accent)",
  Today: "var(--so-move)",
  Next: "var(--so-exercise)",
  Waiting: "var(--so-warn)",
  Collections: "var(--so-stand)",
  Someday: "var(--so-purple)",
};

const FOLDER_ORDER = ["Inbox", "Today", "Next", "Waiting", "Collections", "Someday"];

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const raw = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return Math.round(raw * 10) / 10;
}

function completedDay(task: TaskEntry): string | null {
  return task.completedAt ? task.completedAt.slice(0, 10) : null;
}

function droppedDay(task: TaskEntry): string {
  return (task.dropped ?? task.updatedAt).slice(0, 10);
}

function cycleDays(task: TaskEntry): number | null {
  const endStr = task.completedAt ?? null;
  if (!endStr || !task.createdAt) return null;
  const start = new Date(task.createdAt).getTime();
  const end = new Date(endStr).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
  return (end - start) / 86_400_000;
}

export function computeTaskHealth(
  entries: EntryEntity[],
  now: Date = new Date(),
): TaskHealthSummary {
  const tasks = entries.filter((e): e is TaskEntry => e.type === "task");
  const todayIso = toIsoDate(now);
  const openTasks = tasks.filter((t) => t.status === "open");
  const doneTasks = tasks.filter((t) => t.status === "done");
  const droppedTasks = tasks.filter((t) => t.status === "dropped");

  const migratedTasks = tasks.filter((t) => (t.moved ?? 0) > 0);
  const totalMoved = tasks.reduce((sum, t) => sum + (t.moved ?? 0), 0);

  const stuckTasks = openTasks
    .filter((t) => (t.moved ?? 0) >= 3)
    .sort((a, b) => (b.moved ?? 0) - (a.moved ?? 0));

  const overdueTasks = openTasks
    .filter((t) => Boolean(t.due) && (t.due as string) < todayIso)
    .sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));

  const sevenDaysAgoMs = now.getTime() - 7 * 86_400_000;
  const staleWaitingTasks = openTasks
    .filter((t) => t.folder === "Waiting")
    .filter((t) => {
      const ts = new Date(t.updatedAt || t.createdAt).getTime();
      return Number.isFinite(ts) && ts < sevenDaysAgoMs;
    })
    .sort((a, b) => (a.updatedAt || a.createdAt).localeCompare(b.updatedAt || b.createdAt));

  const openParentsWithChildren = new Set(
    openTasks.map((t) => t.parentId).filter((id): id is string => Boolean(id)),
  );
  const stalledProjects = openTasks.filter(
    (t) =>
      (t.folder === "Collections" || t.folder === "Projects") &&
      !t.parentId &&
      !openParentsWithChildren.has(t.id),
  );

  const dueDoneTasks = doneTasks.filter((t) => Boolean(t.due && completedDay(t)));
  const onTimeDoneCount = dueDoneTasks.filter(
    (t) => (completedDay(t) as string) <= (t.due as string),
  ).length;
  const onTimeRate =
    dueDoneTasks.length > 0 ? Math.round((onTimeDoneCount / dueDoneTasks.length) * 100) : null;

  const ratioTotal = doneTasks.length + migratedTasks.length + droppedTasks.length;
  const pct = (count: number) => (ratioTotal > 0 ? Math.round((count / ratioTotal) * 100) : 0);

  const activeTotal = doneTasks.length + openTasks.length;
  const doneRatePct = activeTotal > 0 ? Math.round((doneTasks.length / activeTotal) * 100) : 0;
  const closedTotal = doneTasks.length + droppedTasks.length;
  const dropRatePct = closedTotal > 0 ? Math.round((droppedTasks.length / closedTotal) * 100) : 0;

  const todayOpenCount = openTasks.filter((t) => t.folder === "Today").length;
  const todayDoneCount = doneTasks.filter((t) => completedDay(t) === todayIso).length;
  const todayTotalCount = todayOpenCount + todayDoneCount;
  const todayProgressPct =
    todayTotalCount > 0 ? Math.round((todayDoneCount / todayTotalCount) * 100) : 0;

  const folderMap = new Map<string, number>();
  for (const t of openTasks) {
    const normalized = t.folder === "Projects" ? "Collections" : t.folder;
    const key = FOLDER_ORDER.includes(normalized) ? normalized : "Other";
    folderMap.set(key, (folderMap.get(key) ?? 0) + 1);
  }
  const folderCounts: FolderCount[] = [...FOLDER_ORDER, "Other"]
    .map((folder) => ({
      folder,
      count: folderMap.get(folder) ?? 0,
      color: FOLDER_COLORS[folder] ?? "var(--so-text-secondary)",
    }))
    .filter((f) => f.count > 0);

  const weeklyFlow: DailyFlowPoint[] = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - idx));
    const date = toIsoDate(d);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    const created = tasks.filter((t) => t.createdAt?.slice(0, 10) === date).length;
    const completed = doneTasks.filter((t) => completedDay(t) === date).length;
    const dropped = droppedTasks.filter((t) => droppedDay(t) === date).length;
    return { date, label, created, completed, dropped };
  });

  const netFlow7d = weeklyFlow.reduce(
    (sum, day) => sum + (day.completed + day.dropped - day.created),
    0,
  );

  const urgentCycles = doneTasks
    .filter((t) => t.priority === "P0" || t.priority === "P1")
    .map(cycleDays)
    .filter((v): v is number => v !== null);
  const normalCycles = doneTasks
    .filter((t) => t.priority !== "P0" && t.priority !== "P1")
    .map(cycleDays)
    .filter((v): v is number => v !== null);

  return {
    totalTasks: tasks.length,
    openCount: openTasks.length,
    doneCount: doneTasks.length,
    droppedCount: droppedTasks.length,
    migratedCount: migratedTasks.length,
    totalMoved,
    stuckTasks,
    overdueTasks,
    overdueOpenCount: overdueTasks.length,
    staleWaitingTasks,
    stalledProjects,
    onTimeRate,
    onTimeDoneCount,
    dueDoneCount: dueDoneTasks.length,
    donePct: pct(doneTasks.length),
    migratedPct: pct(migratedTasks.length),
    droppedPct: pct(droppedTasks.length),
    doneRatePct,
    dropRatePct,
    todayDoneCount,
    todayTotalCount,
    todayProgressPct,
    folderCounts,
    weeklyFlow,
    netFlow7d,
    urgentMedianDays: median(urgentCycles),
    normalMedianDays: median(normalCycles),
  };
}
