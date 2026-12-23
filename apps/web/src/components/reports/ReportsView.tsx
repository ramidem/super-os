'use client';

import { useEffect, useMemo } from 'react';
import {
  ActivityIcon,
  Alert,
  Card,
  EmptyState,
  Skeleton,
  StatTile,
  useToast,
} from '@super-os/ui';
import { toFriendlyApiError } from '../../lib/api/tasks';
import { AppShellHeader } from '../layout/AppShellHeader';
import { useSettings } from '../settings/SettingsProvider';
import { useRememberPage } from '../tasks/useTabNavigation';
import { useTasks } from '../tasks/useTasks';
import { computeMetricsSummary } from './metricsUtils';
import { computeTaskHealth } from './taskMetricsUtils';
import { TaskHealthSection } from './TaskHealthSection';
import { useMetrics } from './useMetrics';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_LOCAL_URL ?? ''
).replace(/\/$/, '');

export function ReportsView() {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const { metrics, loading, error } = useMetrics(apiBase);
  const { tasks, loading: tasksLoading } = useTasks(apiBase);
  useRememberPage('/tasks/reports');

  useEffect(() => {
    if (!error) return;
    toast({
      tone: 'danger',
      title: 'Unable to load reports',
      description: toFriendlyApiError(new Error(error), 'load reports'),
    });
  }, [error, toast]);

  const summary = useMemo(() => computeMetricsSummary(metrics), [metrics]);
  const taskHealth = useMemo(() => computeTaskHealth(tasks), [tasks]);
  const isBusy = loading || tasksLoading;
  const hasAnyData = summary.hasData || taskHealth.totalTasks > 0;

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={summary.day ? `Day ${summary.day}` : 'Numbers'}
      />

      {isBusy ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={88} />
          <Skeleton height={180} />
        </div>
      ) : !hasAnyData ? (
        <EmptyState
          icon={<ActivityIcon size={24} />}
          title="No numbers yet"
          description="Daily counts, targets, and funnel totals will appear here once recorded."
        />
      ) : (
        <div className="tasks-stack">
          <TaskHealthSection health={taskHealth} />

          {summary.hasData && (
            <>
              {summary.alarms.map((alarm) => (
                <Alert key={alarm} tone="danger" role="alert">
                  {alarm}
                </Alert>
              ))}

              <div className="reports-stats">
                <StatTile
                  label="Sent"
                  value={String(summary.funnel.applications)}
                />
                <StatTile
                  label="Pace / day"
                  value={summary.pace !== null ? String(summary.pace) : '—'}
                />
                <StatTile
                  label="Interviews"
                  value={String(summary.funnel.interviews)}
                />
                <StatTile
                  label="Income"
                  value={`₱${summary.income.toLocaleString()}`}
                />
              </div>

              <Card>
                <h2 className="so-heading-section" style={{ marginTop: 0 }}>
                  Numbers
                </h2>
                <table className="reports-table">
                  <thead>
                    <tr>
                      <th>Metric</th>
                      <th className="reports-num">Today</th>
                      <th className="reports-num">This week</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.table.map((row) => (
                      <tr key={row.key}>
                        <td>{row.label}</td>
                        <td className="reports-num">
                          {row.today}
                          {row.daily !== null ? `/${row.daily}` : ''}
                        </td>
                        <td className="reports-num">
                          {row.week}
                          {row.weekly !== null ? `/${row.weekly}` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>

              <Card>
                <div className="reports-funnel so-secondary">
                  <span>{summary.funnel.applications} sent</span>
                  <span aria-hidden="true">→</span>
                  <span>{summary.funnel.responses} replies</span>
                  <span aria-hidden="true">→</span>
                  <span>{summary.funnel.interviews} interviews</span>
                  <span aria-hidden="true">→</span>
                  <span>{summary.funnel.offers} offers</span>
                </div>
              </Card>
            </>
          )}
        </div>
      )}
    </main>
  );
}
