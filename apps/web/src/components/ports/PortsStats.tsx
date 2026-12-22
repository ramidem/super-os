'use client';

import { Alert, StatTile } from '@super-os/ui';

export function PortsStats({
  total,
  up,
  down,
  error,
}: {
  total: number;
  up: number;
  down: number;
  error: string | null;
}) {
  return (
    <>
      <section className="ports-stats" aria-label="Service summary">
        <StatTile label="Total" value={String(total)} />
        <StatTile label="Online" value={String(up)} tone="exercise" />
        <StatTile label="Offline" value={String(down)} tone="move" />
      </section>

      {error ? (
        <div style={{ marginBottom: '1rem' }}>
          <Alert tone="danger" role="alert" title="Request failed">
            {error}
          </Alert>
        </div>
      ) : null}
    </>
  );
}
