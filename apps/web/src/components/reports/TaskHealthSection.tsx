'use client';

import { Alert, Badge, Card, StatTile } from '@super-os/ui';
import type { TaskHealthSummary } from './taskMetricsUtils';

interface TaskHealthSectionProps {
  health: TaskHealthSummary;
}

export function TaskHealthSection({ health }: TaskHealthSectionProps) {
  if (health.totalTasks === 0) return null;

  const onTimeLabel =
    health.onTimeRate !== null
      ? `${health.onTimeRate}% (${health.onTimeDoneCount}/${health.dueDoneCount})`
      : '—';

  return (
    <div className="tasks-stack">
      {health.stuckTasks.length > 0 && (
        <Alert tone="danger" role="alert">
          {health.stuckTasks.length} stuck{' '}
          {health.stuckTasks.length === 1 ? 'task' : 'tasks'} moved 3+ times:{' '}
          {health.stuckTasks
            .slice(0, 3)
            .map((t) => `${t.title} (×${t.moved ?? 0})`)
            .join(', ')}
        </Alert>
      )}

      <div className="reports-stats">
        <StatTile label="Total moved" value={String(health.totalMoved)} />
        <StatTile label="Stuck (3+)" value={String(health.stuckTasks.length)} />
        <StatTile label="Overdue open" value={String(health.overdueOpenCount)} />
        <StatTile label="On-time rate" value={onTimeLabel} />
      </div>

      <Card>
        <h2 className="so-heading-section" style={{ marginTop: 0 }}>
          Task flow &amp; migrations
        </h2>
        <div className="reports-funnel so-secondary">
          <span>
            Done <strong>{health.doneCount}</strong> ({health.donePct}%)
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Migrated <strong>{health.migratedCount}</strong> (
            {health.migratedPct}%)
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Dropped <strong>{health.droppedCount}</strong> ({health.droppedPct}
            %)
          </span>
        </div>

        {health.stuckTasks.length > 0 && (
          <div className="reports-stuck-list">
            {health.stuckTasks.map((task) => (
              <div key={task.id} className="reports-stuck-row">
                <span className="reports-stuck-title">{task.title}</span>
                <div className="reports-stuck-meta">
                  <Badge tone="danger">×{task.moved ?? 0}</Badge>
                  <Badge>{task.folder}</Badge>
                  {task.due && <span className="so-secondary">!{task.due}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
