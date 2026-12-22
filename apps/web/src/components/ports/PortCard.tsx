'use client';

import type { PortEntity } from '@super-os/contracts';
import { Badge, Button, Card } from '@super-os/ui';

function statusBadge(status: PortEntity['lastStatus']) {
  if (status === 'up') return { tone: 'exercise' as const, label: 'Up' };
  if (status === 'down') return { tone: 'move' as const, label: 'Down' };
  return { tone: 'muted' as const, label: 'Pending' };
}

export function formatInterval(sec: number): string {
  if (sec <= 0) return 'manual ping';
  if (sec % 60 === 0) {
    const mins = sec / 60;
    return `pings every ${mins} min${mins === 1 ? '' : 's'}`;
  }
  return `pings every ${sec}s`;
}

export function PortCard({
  port,
  pinging,
  onPing,
  onDelete,
}: {
  port: PortEntity;
  pinging: boolean;
  onPing: (id: string) => void;
  onDelete: (port: PortEntity) => void;
}) {
  const badge = statusBadge(port.lastStatus);
  const metaParts: string[] = [];
  if (typeof port.lastStatusCode === 'number') {
    metaParts.push(`HTTP ${port.lastStatusCode}`);
  }
  if (typeof port.lastLatencyMs === 'number') {
    metaParts.push(`${port.lastLatencyMs} ms`);
  }
  if (port.lastCheckedAt) {
    metaParts.push(
      new Date(port.lastCheckedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    );
  }

  return (
    <Card>
      <div className="ports-route-top">
        <span className="ports-route-name">{port.name}</span>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>
      <a
        className="ports-route-url"
        href={port.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {port.url}
      </a>
      <div className="ports-route-meta">
        <span>{metaParts.length > 0 ? metaParts.join(' · ') : 'Not pinged yet'}</span>
        <div className="ports-row-actions">
          <Button
            variant="soft"
            onClick={() => onPing(port.id)}
            disabled={pinging}
            aria-busy={pinging}
          >
            {pinging ? 'Pinging…' : 'Ping'}
          </Button>
          <Button
            variant="danger"
            onClick={() => onDelete(port)}
            aria-label={`Remove ${port.name}`}
          >
            Remove
          </Button>
        </div>
      </div>
    </Card>
  );
}
