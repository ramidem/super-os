import type { RingMetric } from "@super-os/ui";
import type { TaskHealthSummary } from "./taskMetricsUtils";

const trackColorFor = (color: string) => `color-mix(in srgb, ${color} 20%, transparent)`;

export function useTaskHealthCharts(health: TaskHealthSummary) {
  const onTimeLabel =
    health.onTimeRate !== null
      ? `${health.onTimeRate}% (${health.onTimeDoneCount}/${health.dueDoneCount})`
      : "—";

  const ringRows = [
    {
      id: "done-rate",
      label: "Done rate",
      progress: health.doneRatePct / 100,
      color: "var(--so-exercise)",
      value: `${health.doneRatePct}%`,
    },
    {
      id: "on-time",
      label: "On-time rate",
      progress: (health.onTimeRate ?? 0) / 100,
      color: "var(--so-stand)",
      value: onTimeLabel,
    },
    {
      id: "today",
      label: "Today cleared",
      progress: health.todayProgressPct / 100,
      color: "var(--so-move)",
      value: `${health.todayDoneCount}/${health.todayTotalCount} (${health.todayProgressPct}%)`,
    },
  ];

  const rings: RingMetric[] = ringRows.map(({ id, label, progress, color }) => ({
    id,
    label,
    progress,
    color,
    trackColor: trackColorFor(color),
  }));

  const stats = [
    {
      label: "Total moved",
      value: String(health.totalMoved),
      info: "Total times tasks have been moved or pushed across all tasks.",
    },
    {
      label: "Stuck (3+)",
      value: String(health.stuckTasks.length),
      info: "Open tasks moved or pushed 3 or more times.",
    },
    {
      label: "Overdue open",
      value: String(health.overdueOpenCount),
      info: "Open tasks with a due date earlier than today.",
    },
    {
      label: "Drop rate",
      value: `${health.dropRatePct}%`,
      info: "Share of closed tasks (done + dropped) that were intentionally dropped.",
    },
  ];

  const outcomeSegments = [
    { label: "Done", value: health.doneCount, color: "var(--so-exercise)" },
    { label: "Migrated", value: health.migratedCount, color: "var(--so-warn)" },
    { label: "Dropped", value: health.droppedCount, color: "var(--so-move)" },
  ];

  const folderSegments = health.folderCounts.map((f) => ({
    label: f.folder,
    value: f.count,
    color: f.color,
  }));

  const completedBars = health.weeklyFlow.map((d) => ({
    label: d.label,
    value: d.completed,
    color: "var(--so-exercise)",
  }));

  const createdBars = health.weeklyFlow.map((d) => ({
    label: d.label,
    value: d.created,
    color: "var(--so-stand)",
  }));

  const netLabel =
    health.netFlow7d > 0
      ? `+${health.netFlow7d} cleared`
      : health.netFlow7d < 0
        ? `${health.netFlow7d} backlog`
        : "even";

  return {
    ringRows,
    rings,
    stats,
    outcomeSegments,
    folderSegments,
    completedBars,
    createdBars,
    netLabel,
  };
}
