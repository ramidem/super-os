"use client";

import type { ReactNode } from "react";
import { Alert, BarChart, Card, DonutChart, InfoTip } from "@super-os/ui";
import { TaskHealthHero } from "./TaskHealthHero";
import type { TaskHealthSummary } from "./taskMetricsUtils";
import { useTaskHealthCharts } from "./useTaskHealthCharts";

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

export function TaskHealthSection({ health }: TaskHealthSectionProps) {
  const {
    ringRows,
    rings,
    stats,
    outcomeSegments,
    folderSegments,
    completedBars,
    createdBars,
    netLabel,
  } = useTaskHealthCharts(health);

  if (health.totalTasks === 0) return null;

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

      <TaskHealthHero ringRows={ringRows} rings={rings} stats={stats} />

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
