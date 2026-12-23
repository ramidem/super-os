import type { TaskEntity } from '@super-os/contracts';

export interface TaskHealthSummary {
  totalTasks: number;
  openCount: number;
  doneCount: number;
  droppedCount: number;
  migratedCount: number;
  totalMoved: number;
  stuckTasks: TaskEntity[];
  overdueOpenCount: number;
  onTimeRate: number | null;
  onTimeDoneCount: number;
  dueDoneCount: number;
  donePct: number;
  migratedPct: number;
  droppedPct: number;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeTaskHealth(
  tasks: TaskEntity[],
  now: Date = new Date(),
): TaskHealthSummary {
  const todayIso = toIsoDate(now);
  const openTasks = tasks.filter((t) => t.status === 'open');
  const doneTasks = tasks.filter((t) => t.status === 'done');
  const droppedTasks = tasks.filter((t) => t.status === 'dropped');

  const migratedTasks = tasks.filter((t) => (t.moved ?? 0) > 0);
  const totalMoved = tasks.reduce((sum, t) => sum + (t.moved ?? 0), 0);

  const stuckTasks = openTasks
    .filter((t) => (t.moved ?? 0) >= 3)
    .sort((a, b) => (b.moved ?? 0) - (a.moved ?? 0));

  const overdueOpenCount = openTasks.filter(
    (t) => Boolean(t.due) && (t.due as string) < todayIso,
  ).length;

  const dueDoneTasks = doneTasks.filter((t) => Boolean(t.due && t.completed));
  const onTimeDoneCount = dueDoneTasks.filter(
    (t) => (t.completed as string) <= (t.due as string),
  ).length;
  const onTimeRate =
    dueDoneTasks.length > 0
      ? Math.round((onTimeDoneCount / dueDoneTasks.length) * 100)
      : null;

  const ratioTotal =
    doneTasks.length + migratedTasks.length + droppedTasks.length;
  const pct = (count: number) =>
    ratioTotal > 0 ? Math.round((count / ratioTotal) * 100) : 0;

  return {
    totalTasks: tasks.length,
    openCount: openTasks.length,
    doneCount: doneTasks.length,
    droppedCount: droppedTasks.length,
    migratedCount: migratedTasks.length,
    totalMoved,
    stuckTasks,
    overdueOpenCount,
    onTimeRate,
    onTimeDoneCount,
    dueDoneCount: dueDoneTasks.length,
    donePct: pct(doneTasks.length),
    migratedPct: pct(migratedTasks.length),
    droppedPct: pct(droppedTasks.length),
  };
}
