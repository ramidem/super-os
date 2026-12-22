'use client';

import type { PortEntity } from '@super-os/contracts';
import { ActivityIcon, Button, EmptyState, PlusIcon, Skeleton } from '@super-os/ui';
import { PortCard } from './PortCard';

export function PortsList({
  loading,
  ports,
  pingingIds,
  onAddOpen,
  onPing,
  onEdit,
  onDelete,
}: {
  loading: boolean;
  ports: PortEntity[];
  pingingIds: Record<string, boolean>;
  onAddOpen: () => void;
  onPing: (id: string) => void;
  onEdit: (port: PortEntity) => void;
  onDelete: (port: PortEntity) => void;
}) {
  if (loading) {
    return (
      <div className="ports-stack" aria-busy="true">
        <Skeleton height={88} />
        <Skeleton height={88} />
      </div>
    );
  }
  if (ports.length === 0) {
    return (
      <EmptyState
        icon={<ActivityIcon size={28} />}
        title="No services yet"
        description="Add a URL to start checking status and latency."
        action={
          <Button variant="accent" onClick={onAddOpen}>
            <PlusIcon size={15} />
            Add first URL
          </Button>
        }
      />
    );
  }
  return (
    <section className="ports-stack" aria-label="Monitored services">
      {ports.map((port) => (
        <PortCard
          key={port.id}
          port={port}
          pinging={Boolean(pingingIds[port.id])}
          onPing={onPing}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}
