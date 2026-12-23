"use client";

import { useState } from "react";
import type { TaskEntry } from "@super-os/contracts";
import { Button } from "@super-os/ui";
import { AddTaskSheet } from "../tasks/AddTaskSheet";
import type { GtdTask } from "../tasks/staticTasks";
import { formatRelativeDue } from "../tasks/taskFilters";
import { useTasks } from "../tasks/useTasks";
import { useTaskUndo } from "../tasks/useTaskUndo";
import { useUsers } from "../tasks/useUsers";
import type { TaskHealthSummary } from "./taskMetricsUtils";
import { TriageCard } from "./TriageCard";

type TriageAction = "done" | "drop" | "today";

interface TaskTriageSectionProps {
  health: TaskHealthSummary;
  apiBase: string;
}

export function TaskTriageSection({ health, apiBase }: TaskTriageSectionProps) {
  const undoable = useTaskUndo(apiBase);
  const [open, setOpen] = useState<TaskEntry | null>(null);
  const { tasks, addTask, updateTask } = useTasks(apiBase);
  const { users } = useUsers(apiBase);
  const hasAny =
    health.overdueTasks.length > 0 ||
    health.stuckTasks.length > 0 ||
    health.staleWaitingTasks.length > 0 ||
    health.stalledProjects.length > 0;

  if (!hasAny) return null;

  const runAction = (task: TaskEntry, action: TriageAction) => {
    setOpen(null);
    if (action === "today") void undoable.migrate(task, "Today");
    else if (action === "drop") void undoable.drop(task);
    else void undoable.done(task);
  };

  const actionButton = (task: TaskEntry, action: TriageAction, label: string) => (
    <Button type="button" variant="soft" onClick={() => runAction(task, action)}>
      {label}
    </Button>
  );

  return (
    <div className="tasks-stack">
      <TriageCard
        onOpen={setOpen}
        title="Overdue open"
        tipLabel="About Overdue open"
        tipText="Open tasks whose due date is before today."
        link={{ href: "/tasks?tab=today", label: "Open Today" }}
        tasks={health.overdueTasks}
        filter="overdue"
        renderMeta={(task) => (
          <span className="reports-triage-late" title={task.due ?? ""}>
            {formatRelativeDue(task.due ?? "")}
          </span>
        )}
      />

      <TriageCard
        onOpen={setOpen}
        title="Stuck tasks"
        tipLabel="About Stuck tasks"
        tipText="Open tasks moved or pushed 3 or more times. Consider breaking them down, doing them today, or dropping them."
        tasks={health.stuckTasks}
        filter="stuck"
        renderMeta={(task) => (
          <span className="reports-triage-late">
            moved {task.moved ?? 0} {task.moved === 1 ? "time" : "times"}
          </span>
        )}
      />

      <TriageCard
        onOpen={setOpen}
        title="Stale waiting (> 7d)"
        tipLabel="About Stale waiting"
        tipText="Tasks in Waiting with no updates for more than 7 days."
        link={{ href: "/tasks?tab=waiting", label: "Open Waiting" }}
        tasks={health.staleWaitingTasks}
        filter="stale"
        renderMeta={(task) => formatRelativeDue((task.updatedAt || task.createdAt).slice(0, 10))}
      />

      <TriageCard
        onOpen={setOpen}
        title="Stalled collections (0 open sub-items)"
        tipLabel="About Stalled collections"
        tipText="Open root collections that have no open sub-items to move them forward."
        link={{ href: "/collections", label: "Open Collections" }}
        tasks={health.stalledProjects}
        filter="stalled"
        renderMeta={(task) => task.priority}
      />
      <AddTaskSheet
        open={Boolean(open)}
        task={open as GtdTask | null}
        apiBase={apiBase}
        users={users}
        childNotes={(tasks as GtdTask[]).filter(
          (t) => t.type === "note" && t.parentId === open?.id,
        )}
        actions={
          open && open.folder !== "Collections" && open.folder !== "Projects" ? (
            <>
              {open.folder !== "Today" && actionButton(open, "today", "Move to Today")}
              {actionButton(open, "drop", "Drop")}
              {actionButton(open, "done", "Done")}
            </>
          ) : null
        }
        onClose={() => setOpen(null)}
        onAdd={addTask}
        onSave={(id, input) => updateTask({ id, input })}
      />
    </div>
  );
}
