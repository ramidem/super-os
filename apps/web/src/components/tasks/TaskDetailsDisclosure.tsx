"use client";

import type { GtdTask } from "./staticTasks";

export function hasTaskDetails(task: GtdTask, noteCount = 0): boolean {
  const location = task.type === "event" ? task.location : null;
  return Boolean(task.note || location || task.source || task.createdAt || noteCount > 0);
}

export function TaskDetailsBody({ task }: { task: GtdTask }) {
  const noteText = task.note;
  const location = task.type === "event" ? task.location : null;
  const sourceIsUrl = Boolean(task.source && /^https?:\/\//i.test(task.source));

  return (
    <div className="tasks-details-body so-secondary">
      {noteText ? (
        <p>
          <strong>Note:</strong> {noteText}
        </p>
      ) : null}
      {location ? (
        <p>
          <strong>Location:</strong> {location}
        </p>
      ) : null}
      {task.source ? (
        <p>
          <strong>Source:</strong>{" "}
          {sourceIsUrl ? (
            <a href={task.source} target="_blank" rel="noreferrer" className="tasks-gtd-link">
              {task.source}
            </a>
          ) : (
            task.source
          )}
        </p>
      ) : null}
      {task.createdAt ? (
        <p>
          <strong>Created:</strong> {task.createdAt.slice(0, 10)}
        </p>
      ) : null}
    </div>
  );
}
