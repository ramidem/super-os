'use client';

import type { BriefResponse } from '@super-os/contracts';
import { Badge, Card } from '@super-os/ui';
import { toLocalIsoDate } from './taskFilters';

function parseYesterday(raw?: string): {
  verdict: string;
  lines: string[];
} | null {
  const cleaned = raw?.trim();
  if (!cleaned) return null;
  const parts = cleaned
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  return {
    verdict: parts[0],
    lines: parts.slice(1),
  };
}

export function DailyBriefHeader({
  brief,
  openCount,
  doneTodayCount,
}: {
  brief: BriefResponse | null;
  openCount: number;
  doneTodayCount: number;
}) {
  const todayIso = toLocalIsoDate(new Date());
  const briefDate = brief?.date?.trim() || null;
  const isStale = Boolean(briefDate && briefDate !== todayIso);
  const goal = brief?.goal?.trim() || null;
  const yesterday = parseYesterday(brief?.yesterday);

  return (
    <Card className="brief-card">
      <div className="brief-top">
        <div className="brief-meta">
          <span className="brief-date">
            {briefDate ? `Brief · ${briefDate}` : 'Daily brief'}
          </span>
          {isStale ? <Badge tone="accent">Stale</Badge> : null}
        </div>
        <div className="brief-counts">
          <Badge tone="muted">{openCount} open</Badge>
          <Badge tone="exercise">{doneTodayCount} done today</Badge>
        </div>
      </div>

      {goal ? (
        <div className="brief-goal" role="note" aria-label="Daily goal">
          {goal}
        </div>
      ) : null}

      {yesterday ? (
        <details className="brief-yesterday">
          <summary>
            <span className="brief-yesterday-label">Yesterday:</span>{' '}
            <span>{yesterday.verdict}</span>
          </summary>
          {yesterday.lines.length > 0 ? (
            <ul className="brief-yesterday-list">
              {yesterday.lines.map((line, index) => (
                <li key={index}>{line}</li>
              ))}
            </ul>
          ) : null}
        </details>
      ) : null}
    </Card>
  );
}
