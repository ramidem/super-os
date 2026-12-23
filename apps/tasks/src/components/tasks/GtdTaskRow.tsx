'use client';

import { Badge, Button, Card, CheckIcon, ChevronIcon, CloseIcon } from '@super-os/ui';
import type { GtdTask } from './staticTasks';
import { TaskDetailsDisclosure } from './TaskDetailsDisclosure';
import { toLocalIsoDate } from './taskFilters';
import { BellIcon, CalendarIcon, LinkIcon, ReopenIcon, RepeatIcon } from './TaskIcons';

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
          </div>
          <TaskDetailsDisclosure task={task} />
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
            <Button variant="soft" onClick={() => onReopen?.(task.id)} title="Reopen" aria-label="Reopen">
              <ReopenIcon size={15} />
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );

  if (flat) {
    return <div className={`tasks-gtd-flat${isOverdue ? ' tasks-gtd-overdue' : ''}`}>{content}</div>;
  }

  return <Card className={`tasks-gtd-card${isOverdue ? ' tasks-gtd-overdue' : ''}`}>{content}</Card>;
}
