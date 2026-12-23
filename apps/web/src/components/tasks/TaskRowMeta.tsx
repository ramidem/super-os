"use client";

import { Badge, InfoIcon } from "@super-os/ui";
import type { GtdTask } from "./staticTasks";
import { hasTaskDetails } from "./TaskDetailsDisclosure";
import { formatRelativeDue } from "./taskFilters";
import { BellIcon, BranchIcon, LinkIcon, RepeatIcon } from "./TaskIcons";

interface TaskRowMetaProps {
  task: GtdTask;
  isOpen: boolean;
  isOverdue: boolean;
  readOnly: boolean;
  subtaskCount: number;
  noteCount?: number;
  showDetails: boolean;
  showSubtasks: boolean;
  onEdit?: (task: GtdTask) => void;
  onToggleDetails: () => void;
  onToggleSubtasks: () => void;
}

export function TaskRowMeta({
  task,
  isOpen,
  isOverdue,
  readOnly,
  subtaskCount,
  noteCount = 0,
  showDetails,
  showSubtasks,
  onEdit,
  onToggleDetails,
  onToggleSubtasks,
}: TaskRowMetaProps) {
  const editMode = !readOnly && Boolean(onEdit);
  const showDetailsToggle = editMode || hasTaskDetails(task, noteCount);
  const movedCount = task.type === "task" ? (task.moved ?? 0) : 0;
  const due = task.type === "task" ? task.due : null;
  const alarms = task.type === "note" ? undefined : task.alarms;
  const recurrenceRule = task.type === "note" ? undefined : task.recurrenceRule;
  const isStuck = isOpen && movedCount >= 3;
  const subitemsLabel = `${subtaskCount} sub-item${subtaskCount === 1 ? "" : "s"}`;

  return (
    <div className="tasks-gtd-meta so-secondary">
      {showDetailsToggle && (
        <button
          type="button"
          className="tasks-details-icon-btn"
          aria-expanded={editMode ? undefined : showDetails}
          onClick={() => (editMode ? onEdit?.(task) : onToggleDetails())}
          title={editMode ? "Edit task" : "Details"}
          aria-label={editMode ? "Edit task" : "Details"}
        >
          <InfoIcon size={13} />
        </button>
      )}
      {due && (
        <span className={isOverdue ? "tasks-due-overdue" : undefined} title={due}>
          {formatRelativeDue(due)}
        </span>
      )}
      {isStuck ? (
        <Badge
          tone="stand"
          title={`Migrated ${movedCount} times — consider breaking down or dropping`}
        >
          Stuck ×{movedCount}
        </Badge>
      ) : (
        movedCount > 0 && (
          <span className="tasks-count-circle" title={`Migrated ${movedCount} times`}>
            ×{movedCount}
          </span>
        )
      )}
      {task.tags?.map((tag) => (
        <Badge key={tag} tone="accent" className="tasks-tag-badge">
          #{tag}
        </Badge>
      ))}
      {Boolean(alarms?.length) && (
        <span
          className="tasks-meta-icon"
          title="Reminder alarm set"
          aria-label="Reminder alarm set"
        >
          <BellIcon />
        </span>
      )}
      {recurrenceRule && (
        <span className="tasks-meta-icon" title={`Repeats ${recurrenceRule.frequency}`}>
          <RepeatIcon /> {recurrenceRule.frequency}
        </span>
      )}
      {task.url && (
        <a
          href={task.url}
          target="_blank"
          rel="noreferrer"
          className="tasks-gtd-link tasks-meta-icon"
          aria-label="Open link"
          title={task.url}
        >
          <LinkIcon />
        </a>
      )}
      {subtaskCount > 0 && (
        <button
          type="button"
          className="tasks-subitems-pill"
          aria-expanded={showSubtasks}
          onClick={onToggleSubtasks}
          title={subitemsLabel}
          aria-label={subitemsLabel}
        >
          <BranchIcon />
          <span>{subtaskCount}</span>
        </button>
      )}
    </div>
  );
}
