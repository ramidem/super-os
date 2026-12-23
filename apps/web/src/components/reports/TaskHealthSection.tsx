"use client";

import type { ReactNode } from "react";
import {
  ActivityRings,
  Alert,
  BarChart,
  Card,
  DonutChart,
  InfoTip,
  StatTile,
  type RingMetric,
} from "@super-os/ui";
import type { TaskHealthSummary } from "./taskMetricsUtils";

interface TaskHealthSectionProps {
  health: TaskHealthSummary;
}

interface ChartCardProps {
  title: string;
  tipLabel: string;
  tipText: string;
  meta?: string;
  children: ReactNode;
}

function ChartCard({ title, tipLabel, tipText, meta, children }: ChartCardProps) {
  return (
    <Card>
      <InfoTip corner label={tipLabel} text={tipText} />
      {meta ? (
        <div className="reports-ring-row reports-card-head" style={{ marginBottom: "0.6rem" }}>
          <h2 className="so-heading-section" style={{ margin: 0 }}>
            {title}
          </h2>
          <span className="so-secondary" style={{ fontSize: "0.82rem" }}>
            {meta}
          </span>
        </div>
      ) : (
        <h2 className="so-heading-section reports-card-head" style={{ marginTop: 0 }}>
          {title}
        </h2>
      )}
      {children}
    </Card>
  );
}

const formatDays = (days: number | null) => (days !== null ? `${days}d` : "—");

const trackColorFor = (color: string) => `color-mix(in srgb, ${color} 20%, transparent)`;

export function TaskHealthSection({ health }: TaskHealthSectionProps) {
  if (health.totalTasks === 0) return null;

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

  return (
    <div className="tasks-stack">
      {health.stuckTasks.length > 0 && (
        <Alert tone="danger" role="alert">
          {health.stuckTasks.length} stuck {health.stuckTasks.length === 1 ? "task" : "tasks"} moved
          3+ times:{" "}
          {health.stuckTasks
            .slice(0, 3)
            .map((t) => `${t.title} (×${t.moved ?? 0})`)
            .join(", ")}
        </Alert>
      )}

      <div className="reports-hero-grid">
        <Card>
          <InfoTip
            corner
            label="About Task health"
            text="Done rate: share of all tasks marked done. On-time rate: done tasks with a due date finished on or before it. Today cleared: Today tasks done today."
          />
          <div className="reports-rings-card">
            <ActivityRings rings={rings} size={116} ariaLabel="Task health rings" />
            <div className="reports-rings-legend">
              <h2 className="so-heading-section reports-card-head" style={{ margin: 0 }}>
                Task health
              </h2>
              {ringRows.map((row) => (
                <div key={row.id} className="reports-ring-row">
                  <span>
                    <span className="reports-ring-dot" style={{ background: row.color }} />
                    {row.label}
                  </span>
                  <strong>{row.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="reports-stats">
          {stats.map((stat) => (
            <StatTile key={stat.label} label={stat.label} value={stat.value} info={stat.info} />
          ))}
        </div>
      </div>

      <div className="reports-charts-grid">
        <ChartCard
          title="Task outcomes"
          tipLabel="About Task outcomes"
          tipText="Breakdown of completed tasks, tasks moved at least once, and intentionally dropped tasks."
        >
          <DonutChart
            segments={outcomeSegments}
            centerValue={String(health.doneCount + health.migratedCount + health.droppedCount)}
            centerLabel="events"
            label="Task outcomes breakdown"
          />
        </ChartCard>

        <ChartCard
          title="Open by folder"
          tipLabel="About Open by folder"
          tipText="Where currently open tasks sit across your GTD folders."
        >
          <DonutChart
            segments={
              folderSegments.length > 0
                ? folderSegments
                : [{ label: "None", value: 0, color: "var(--so-field)" }]
            }
            centerValue={String(health.openCount)}
            centerLabel="open"
            label="Open tasks by GTD folder"
          />
        </ChartCard>
      </div>

      <div className="reports-charts-grid">
        <ChartCard
          title="7-day completed"
          tipLabel="About 7-day completed"
          tipText="Tasks completed each day over the last 7 days. Net shows completed minus created."
          meta={`Net: ${netLabel}`}
        >
          <BarChart
            data={completedBars}
            color="var(--so-exercise)"
            height={132}
            label="7-day completed tasks"
          />
        </ChartCard>

        <ChartCard
          title="7-day created"
          tipLabel="About 7-day created"
          tipText="Tasks created each day over the last 7 days, plus median days from creation to completion for urgent (P0–P1) vs normal (P2+) tasks."
          meta={`Cycle P0–P1: ${formatDays(health.urgentMedianDays)} · P2+: ${formatDays(health.normalMedianDays)}`}
        >
          <BarChart
            data={createdBars}
            color="var(--so-stand)"
            height={132}
            label="7-day created tasks"
          />
        </ChartCard>
      </div>
    </div>
  );
}
