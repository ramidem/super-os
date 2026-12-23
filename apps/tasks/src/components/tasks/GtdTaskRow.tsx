'use client';

import { useState } from 'react';
import { Badge, Card, CheckIcon, InfoIcon } from '@super-os/ui';
import type { GtdTask } from './staticTasks';
import { TaskDetailsBody, hasTaskDetails } from './TaskDetailsDisclosure';
import { toLocalIsoDate } from './taskFilters';
import { BellIcon, BranchIcon, LinkIcon, RepeatIcon } from './TaskIcons';
import { TaskRowActions } from './TaskRowActions';

export function GtdTaskRow({
  task,
  flat = false,
  readOnly = false,
  subtasks = [],
  onDone,
  onMigrate,
  onSchedule,
  onDrop,
  onReopen,
}: {
  task: GtdTask;
  flat?: boolean;
  readOnly?: boolean;
  subtasks?: GtdTask[];
  onDone?: (id: string) => void;
  onMigrate?: (id: string) => void;
  onSchedule?: (id: string) => void;
  onDrop?: (id: string) => void;
  onReopen?: (id: string) => void;
}) {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const showDetailsToggle = hasTaskDetails(task);
  const hasAlarm = Boolean(task.alarms && task.alarms.length > 0);
  const isOpen = task.status === 'open';
  const todayIso = toLocalIsoDate(new Date());
  const isOverdue = isOpen && Boolean(task.due && task.due < todayIso);
  const isStuck = isOpen && (task.moved ?? 0) >= 3;

  const content = (
    <div className={`tasks-gtd-row${isOverdue ? ' tasks-gtd-row-overdue' : ''}`}>
      <div className="tasks-gtd-left">
        {isOpen ? (
          <button
            type="button"
            className="tasks-check-btn"
            disabled={readOnly}
            onClick={() => onDone?.(task.id)}
            aria-label={`Mark "${task.title}" done`}
            title="Done"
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
            <strong className={!isOpen ? 'tasks-done-title' : undefined}>{task.title}</strong>
            {task.flagged ? <Badge tone="move">Flagged</Badge> : null}
            {task.tags?.map((tag) => (
              <Badge key={tag} tone="accent" className="tasks-tag-badge">
                #{tag}
              </Badge>
            ))}
            {task.owner ? <Badge tone="exercise">@{task.owner}</Badge> : null}
          </div>
          <div className="tasks-gtd-meta so-secondary">
            {showDetailsToggle ? (
              <button
                type="button"
                className="tasks-details-icon-btn"
                aria-expanded={showDetails}
                onClick={() => setShowDetails((prev) => !prev)}
                title="Details"
                aria-label="Details"
              >
                <InfoIcon size={13} />
              </button>
            ) : null}
            {task.folder ? <span>{task.folder}</span> : null}
            {task.due ? <span className={isOverdue ? 'tasks-due-overdue' : undefined}>!{task.due}</span> : null}
            {hasAlarm ? (
              <span className="tasks-meta-icon" title="Reminder alarm set" aria-label="Reminder alarm set">
                <BellIcon />
              </span>
            ) : null}
            {task.recurrenceRule ? (
              <span className="tasks-meta-icon" title={`Repeats ${task.recurrenceRule.frequency}`}>
                <RepeatIcon /> {task.recurrenceRule.frequency}
              </span>
            ) : null}
            {isStuck ? (
              <Badge tone="stand" title={`Migrated ${task.moved} times — consider breaking down or dropping`}>
                Stuck ×{task.moved}
              </Badge>
            ) : (task.moved ?? 0) > 0 ? (
              <span className="tasks-count-circle" title={`Migrated ${task.moved} times`}>
                ×{task.moved}
              </span>
            ) : null}
            {task.url ? (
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
            ) : null}
            {subtasks.length > 0 ? (
              <button
                type="button"
                className="tasks-subitems-pill"
                aria-expanded={showSubtasks}
                onClick={() => setShowSubtasks((prev) => !prev)}
                title={`${subtasks.length} sub-item${subtasks.length === 1 ? '' : 's'}`}
                aria-label={`${subtasks.length} sub-item${subtasks.length === 1 ? '' : 's'}`}
              >
                <BranchIcon />
                <span>{subtasks.length}</span>
              </button>
            ) : null}
          </div>
          {showDetailsToggle && showDetails ? <TaskDetailsBody task={task} /> : null}
        </div>
      </div>

      {!readOnly ? (
        <TaskRowActions
          taskId={task.id}
          isOpen={isOpen}
          onMigrate={onMigrate}
          onSchedule={onSchedule}
          onDrop={onDrop}
          onReopen={onReopen}
        />
      ) : null}
    </div>
  );

  const subitemsBlock =
    showSubtasks && subtasks.length > 0 ? (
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
          />
        ))}
      </div>
    ) : null;

  if (flat) {
    return (
      <div className={`tasks-gtd-flat${isOverdue ? ' tasks-gtd-overdue' : ''}`}>
        {content}
        {subitemsBlock}
      </div>
    );
  }

  return (
    <Card className={`tasks-gtd-card${isOverdue ? ' tasks-gtd-overdue' : ''}`}>
      {content}
      {subitemsBlock}
    </Card>
  );
}
