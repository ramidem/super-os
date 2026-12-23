"use client";

import type { GtdTask } from "./staticTasks";
import { EntryAttachments } from "./EntryAttachments";

export function hasTaskDetails(task: GtdTask): boolean {
  const location = task.type === "event" ? task.location : null;
  return Boolean(task.note || location || task.source || task.createdAt);
}

export function TaskDetailsBody({
  task,
  apiBase,
  readOnly = false,
}: {
  task: GtdTask;
  apiBase?: string;
  readOnly?: boolean;
}) {
  const noteText = task.note;
  const location = task.type === "event" ? task.location : null;
  if (!noteText && !location && !task.source && !task.createdAt && !apiBase) return null;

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
      {apiBase ? (
        <EntryAttachments apiBase={apiBase} entryId={task.id} readOnly={readOnly} />
      ) : null}
    </div>
  );
}
