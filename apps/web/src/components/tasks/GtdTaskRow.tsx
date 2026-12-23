"use client";

import { useState } from "react";
import { TASK_TITLE_MAX, type UpdateEntryInput } from "@super-os/contracts";
import { Card, CheckIcon } from "@super-os/ui";
import type { GtdTask } from "./staticTasks";
import { TaskDetailsBody, hasTaskDetails } from "./TaskDetailsDisclosure";
import { toLocalIsoDate } from "./taskFilters";
import { TaskRowActions } from "./TaskRowActions";
import { TaskRowMeta } from "./TaskRowMeta";
import { TaskRowTitle } from "./TaskRowTitle";
import { useTapExpand } from "./useTapExpand";

interface GtdTaskRowProps {
  task: GtdTask;
  flat?: boolean;
  readOnly?: boolean;
  /** No side buttons; tapping the row opens `onEdit`. */
  tapToEdit?: boolean;
  subtasks?: GtdTask[];
  onDone?: (id: string) => void;
  onMigrate?: (id: string) => void;
  onSchedule?: (id: string, due: string) => void;
  onDrop?: (id: string) => void;
  onReopen?: (id: string) => void;
  onUpdate?: (id: string, input: UpdateEntryInput) => void;
  onEdit?: (task: GtdTask) => void;
}

export function GtdTaskRow({
  task,
  flat = false,
  readOnly = false,
  tapToEdit = false,
  subtasks = [],
  onDone,
  onMigrate,
  onSchedule,
  onDrop,
  onReopen,
  onUpdate,
  onEdit,
}: GtdTaskRowProps) {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const tap = useTapExpand(tapToEdit ? () => onEdit?.(task) : undefined);

  const todayIso = toLocalIsoDate(new Date());
  const isOpen = task.type !== "task" || task.status === "open";
  const canInlineEdit = !readOnly && isOpen && Boolean(onUpdate);
  const due = task.type === "task" ? task.due : null;
  const isOverdue = isOpen && Boolean(due && due < todayIso);
  const childNotes = subtasks.filter((s) => s.type === "note");
  const editMode = !readOnly && Boolean(onEdit);
  const showDetailsBody = !editMode && hasTaskDetails(task, childNotes.length) && showDetails;

  const Wrapper = flat ? "div" : Card;
  const wrapperClass = `${flat ? "tasks-gtd-flat" : "tasks-gtd-card"}${isOverdue ? " tasks-gtd-overdue" : ""}${tap.expanded ? " tasks-gtd-expanded" : ""}${tapToEdit ? " tasks-gtd-tap" : ""}`;

  return (
    <Wrapper ref={tap.ref} className={wrapperClass} onClick={tap.onClick}>
      <div className={`tasks-gtd-row${isOverdue ? " tasks-gtd-row-overdue" : ""}`}>
        <div className="tasks-gtd-left">
          {isOpen ? (
            <button
              type="button"
              className={`tasks-check-btn${task.flagged ? " tasks-check-flagged" : ""}`}
              disabled={readOnly}
              onClick={() => onDone?.(task.id)}
              aria-label={`Mark "${task.title}" done`}
              title="Done"
            >
              <CheckIcon size={14} />
            </button>
          ) : tapToEdit ? (
            <button
              type="button"
              className="tasks-check-btn tasks-check-done"
              onClick={() => onReopen?.(task.id)}
              aria-label={`Reopen "${task.title}"`}
              title="Reopen"
            >
              <CheckIcon size={14} />
            </button>
          ) : (
            <span className="tasks-check-btn tasks-check-done" aria-hidden="true">
              <CheckIcon size={14} />
            </span>
          )}
          <div className="tasks-gtd-body">
            <div className="tasks-gtd-title-line">
              <TaskRowTitle
                title={task.title}
                isOpen={isOpen}
                maxLength={task.type === "task" ? TASK_TITLE_MAX : undefined}
                onEditStart={tap.expand}
                onRename={canInlineEdit ? (title) => onUpdate?.(task.id, { title }) : undefined}
              />
            </div>
            <TaskRowMeta
              task={task}
              isOpen={isOpen}
              isOverdue={isOverdue}
              readOnly={readOnly}
              subtaskCount={subtasks.length}
              noteCount={childNotes.length}
              showDetails={showDetails}
              showSubtasks={showSubtasks}
              onEdit={onEdit}
              onToggleDetails={() => setShowDetails((prev) => !prev)}
              onToggleSubtasks={() => setShowSubtasks((prev) => !prev)}
            />
            {showDetailsBody && <TaskDetailsBody task={task} />}
          </div>
        </div>

        {!readOnly && !tapToEdit && (
          <TaskRowActions
            taskId={task.id}
            isOpen={isOpen}
            onMigrate={onMigrate}
            onSchedule={onSchedule}
            onDrop={onDrop}
            onReopen={onReopen}
          />
        )}
      </div>

      {showSubtasks && subtasks.length > 0 && (
        <div className="tasks-subitems-list">
          {subtasks.map((sub) => (
            <GtdTaskRow
              key={sub.id}
              task={sub}
              flat
              readOnly={readOnly}
              onDone={onDone}
              onMigrate={onMigrate}
              onSchedule={onSchedule}
              onDrop={onDrop}
              onReopen={onReopen}
              onUpdate={onUpdate}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </Wrapper>
  );
}
