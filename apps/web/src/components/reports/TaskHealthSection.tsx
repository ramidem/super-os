"use client";

import type { ReactNode } from "react";
import { Alert, Card, DonutChart, InfoTip, Reveal, TrendChart } from "@super-os/ui";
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

const FLOW_SERIES = [
  { key: "completed", name: "Completed", color: "var(--so-exercise)" },
  { key: "created", name: "Created", color: "var(--so-stand)" },
];

const formatDays = (days: number | null) => (days !== null ? `${days}d` : "—");

export function TaskHealthSection({ health }: TaskHealthSectionProps) {
  const {
    ringRows,
    rings,
    stats,
    outcomeSegments,
    folderSegments,
    flowData,
    flowMessage,
    netLabel,
  } = useTaskHealthCharts(health);

  if (health.totalTasks === 0) return null;

  return (
    <div className="tasks-stack">
      <Reveal>
        <ChartCard
          title="7-day flow"
          tipLabel="About 7-day flow"
          tipText="Tasks completed and created each day over the last 7 days. Backlog is created minus completed and dropped. Cycle is the median days from creation to completion for urgent (P0–P1) vs normal (P2+) tasks."
          meta={netLabel}
        >
          <div style={{ marginBottom: "0.75rem" }}>
            <Alert tone={flowMessage.tone}>{flowMessage.message}</Alert>
          </div>
          <TrendChart data={flowData} series={FLOW_SERIES} label="Completed and created per day" />
          <p className="so-secondary reports-flow-note">
            Cycle P0–P1: {formatDays(health.urgentMedianDays)} · P2+:{" "}
            {formatDays(health.normalMedianDays)}
          </p>
        </ChartCard>
      </Reveal>

      <Reveal>
        <TaskHealthHero ringRows={ringRows} rings={rings} stats={stats} />
      </Reveal>

      <Reveal>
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
              centerValue={String(folderSegments.reduce((sum, s) => sum + s.value, 0))}
              centerLabel="open"
              label="Open tasks by GTD folder"
            />
          </ChartCard>
        </div>
      </Reveal>
    </div>
  );
}
