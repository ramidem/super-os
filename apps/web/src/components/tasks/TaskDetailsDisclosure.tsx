'use client';

import type { GtdTask } from './staticTasks';

export function hasTaskDetails(task: GtdTask): boolean {
  const noteText = task.note ?? task.details ?? task.why ?? task.notes;
  return Boolean(noteText || task.source || task.createdAt);
}

export function TaskDetailsBody({ task }: { task: GtdTask }) {
  const noteText = task.note ?? task.details ?? task.why ?? task.notes;
  if (!noteText && !task.source && !task.createdAt) return null;

  const sourceIsUrl = Boolean(task.source && /^https?:\/\//i.test(task.source));

  return (
    <div className="tasks-details-body so-secondary">
      {noteText ? (
        <p>
          <strong>Note:</strong> {noteText}
        </p>
      ) : null}
      {task.source ? (
        <p>
          <strong>Source:</strong>{' '}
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
