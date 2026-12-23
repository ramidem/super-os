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
import { GtdTabsBar } from '../tasks/GtdTabsBar';
import { computeMetricsSummary } from './metricsUtils';
import { useMetrics } from './useMetrics';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

export function ReportsView() {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const { metrics, loading, error } = useMetrics(apiBase);

  useEffect(() => {
    if (!error) return;
    toast({
      tone: 'danger',
      title: 'Unable to load reports',
      description: toFriendlyApiError(new Error(error), 'load reports'),
    });
  }, [error, toast]);

  const summary = useMemo(() => computeMetricsSummary(metrics), [metrics]);

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={summary.day ? `Day ${summary.day}` : 'Numbers'}
      />

      <GtdTabsBar />

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={88} />
          <Skeleton height={180} />
        </div>
      ) : !summary.hasData ? (
        <EmptyState
          icon={<ActivityIcon size={24} />}
          title="No numbers yet"
          description="Daily counts, targets, and funnel totals will appear here once recorded."
        />
      ) : (
        <div className="tasks-stack">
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
        </div>
      )}
    </main>
  );
}
