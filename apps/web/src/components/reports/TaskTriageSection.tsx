"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import type { TaskAction, TaskEntity } from "@super-os/contracts";
import { Badge, Button, Card, InfoTip, useToast } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import type { TaskHealthSummary } from "./taskMetricsUtils";

type TriageAction = "done" | "drop" | "today";

interface TaskTriageSectionProps {
  health: TaskHealthSummary;
  onAct: (args: { id: string; action: TaskAction }) => Promise<unknown>;
  onMigrate: (args: { id: string; input?: { folder?: string } }) => Promise<unknown>;
}

interface TriageCardProps {
  title: string;
  tipLabel: string;
  tipText: string;
  link?: { href: string; label: string };
  tasks: TaskEntity[];
  renderActions: (task: TaskEntity) => ReactNode;
}

function TriageCard({ title, tipLabel, tipText, link, tasks, renderActions }: TriageCardProps) {
  if (tasks.length === 0) return null;

  const heading = `${title} (${tasks.length})`;

  return (
    <Card>
      <InfoTip corner label={tipLabel} text={tipText} />
      {link ? (
        <div className="reports-ring-row reports-card-head">
          <h2 className="so-heading-section" style={{ margin: 0 }}>
            {heading}
          </h2>
          <Link href={link.href} className="reports-link">
            {link.label}
          </Link>
        </div>
      ) : (
        <h2 className="so-heading-section reports-card-head" style={{ margin: 0 }}>
          {heading}
        </h2>
      )}
      <div className="reports-stuck-list">
        {tasks.map((task) => (
          <div key={task.id} className="reports-stuck-row">
            <span className="reports-stuck-title">{task.title}</span>
            <div className="reports-triage-actions">{renderActions(task)}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function TaskTriageSection({ health, onAct, onMigrate }: TaskTriageSectionProps) {
  const { toast } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  const hasAny =
    health.overdueTasks.length > 0 ||
    health.stuckTasks.length > 0 ||
    health.staleWaitingTasks.length > 0 ||
    health.stalledProjects.length > 0;

  if (!hasAny) return null;

  const runAction = async (task: TaskEntity, action: TriageAction) => {
    setBusyId(task.id);
    try {
      if (action === "today") {
        await onMigrate({ id: task.id, input: { folder: "Today" } });
      } else {
        await onAct({ id: task.id, action });
      }
    } catch (err) {
      toast({
        tone: "danger",
        title: "Task update failed",
        description: toFriendlyApiError(err, "update task"),
      });
    } finally {
      setBusyId(null);
    }
  };

  const actionButton = (task: TaskEntity, action: TriageAction, label: string) => (
    <Button
      type="button"
      variant="soft"
      disabled={busyId === task.id}
      onClick={() => void runAction(task, action)}
    >
      {label}
    </Button>
  );

  return (
    <div className="tasks-stack">
      <TriageCard
        title="Overdue open"
        tipLabel="About Overdue open"
        tipText="Open tasks whose due date is before today."
        link={{ href: "/tasks?tab=today", label: "Open Today" }}
        tasks={health.overdueTasks}
        renderActions={(task) => (
          <>
            <Badge tone="danger">!{task.due}</Badge>
            <Badge>{task.folder}</Badge>
            {task.folder !== "Today" && actionButton(task, "today", "Today")}
            {actionButton(task, "done", "Done")}
          </>
        )}
      />

      <TriageCard
        title="Stuck tasks"
        tipLabel="About Stuck tasks"
        tipText="Open tasks moved or pushed 3 or more times. Consider breaking them down, doing them today, or dropping them."
        tasks={health.stuckTasks}
        renderActions={(task) => (
          <>
            <Badge tone="danger">×{task.moved ?? 0}</Badge>
            <Badge>{task.folder}</Badge>
            {actionButton(task, "done", "Done")}
            {actionButton(task, "drop", "Drop")}
          </>
        )}
      />

      <TriageCard
        title="Stale waiting (> 7d)"
        tipLabel="About Stale waiting"
        tipText="Tasks in Waiting with no updates for more than 7 days."
        link={{ href: "/tasks?tab=waiting", label: "Open Waiting" }}
        tasks={health.staleWaitingTasks}
        renderActions={(task) => (
          <>
            <span className="so-secondary">{(task.updatedAt || task.createdAt).slice(0, 10)}</span>
            {actionButton(task, "done", "Done")}
          </>
        )}
      />

      <TriageCard
        title="Stalled collections (0 open sub-items)"
        tipLabel="About Stalled collections"
        tipText="Open root collections that have no open sub-items to move them forward."
        link={{ href: "/tasks?tab=collections", label: "Open Collections" }}
        tasks={health.stalledProjects}
        renderActions={(task) => <Badge>{task.priority}</Badge>}
      />
    </div>
  );
}
