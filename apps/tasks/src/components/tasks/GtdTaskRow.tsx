'use client';

import { Badge, Button, Card, CheckIcon, ChevronIcon, CloseIcon } from '@super-os/ui';
import type { GtdTask } from './staticTasks';

function CalendarIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function BellIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function RepeatIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function LinkIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function ReopenIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function GtdTaskRow({
  task,
  flat = false,
  readOnly = false,
  onDone,
  onMigrate,
  onSchedule,
  onDrop,
  onReopen,
}: {
  task: GtdTask;
  flat?: boolean;
  readOnly?: boolean;
  onDone?: (id: string) => void;
  onMigrate?: (id: string) => void;
  onSchedule?: (id: string) => void;
  onDrop?: (id: string) => void;
  onReopen?: (id: string) => void;
}) {
  const hasAlarm = Boolean(task.alarms && task.alarms.length > 0);
  const isOpen = task.status === 'open';

  const content = (
    <div className="tasks-gtd-row">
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
              <strong className={!isOpen ? 'tasks-done-title' : undefined}>
                {task.title}
              </strong>
              {task.flagged ? <Badge tone="move">Flagged</Badge> : null}
              {task.tags?.map((tag) => (
                <Badge key={tag} tone="accent" className="tasks-tag-badge">
                  #{tag}
                </Badge>
              ))}
              {task.owner ? <Badge tone="exercise">@{task.owner}</Badge> : null}
            </div>
            <div className="tasks-gtd-meta so-secondary">
              {task.folder ? <span>{task.folder}</span> : null}
              {task.due ? <span>!{task.due}</span> : null}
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
              {(task.moved ?? 0) > 0 ? (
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
            </div>
          </div>
        </div>

        {!readOnly ? (
          <div className="tasks-gtd-actions">
            {isOpen ? (
              <>
                <Button
                  variant="soft"
                  className="tasks-icon-circle-btn tasks-btn-migrate"
                  onClick={() => onMigrate?.(task.id)}
                  title="Migrate forward"
                  aria-label="Migrate forward"
                >
                  <ChevronIcon size={16} />
                </Button>
                <Button
                  variant="soft"
                  className="tasks-icon-circle-btn tasks-btn-schedule"
                  onClick={() => onSchedule?.(task.id)}
                  title="Schedule"
                  aria-label="Schedule"
                >
                  <CalendarIcon size={16} />
                </Button>
                <Button
                  variant="soft"
                  className="tasks-icon-circle-btn tasks-btn-drop"
                  onClick={() => onDrop?.(task.id)}
                  title="Drop"
                  aria-label="Drop"
                >
                  <CloseIcon size={16} />
                </Button>
              </>
            ) : (
              <Button
                variant="soft"
                onClick={() => onReopen?.(task.id)}
                title="Reopen"
                aria-label="Reopen"
              >
                <ReopenIcon size={15} />
              </Button>
            )}
          </div>
        ) : null}
      </div>
  );

  if (flat) {
    return <div className="tasks-gtd-flat">{content}</div>;
  }

  return <Card className="tasks-gtd-card">{content}</Card>;
}
