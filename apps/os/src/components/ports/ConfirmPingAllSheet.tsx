'use client';

import { Button, Sheet } from '@super-os/ui';

export function ConfirmPingAllSheet({
  open,
  count,
  pinging,
  onClose,
  onConfirm,
}: {
  open: boolean;
  count: number;
  pinging: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Ping all services?">
      <div className="stack-sm">
        <p className="so-secondary" style={{ margin: 0 }}>
          Are you sure you want to ping all {count} service{count === 1 ? '' : 's'} now?
        </p>
        <div className="ports-row-actions">
          <Button variant="accent" onClick={onConfirm} disabled={pinging}>
            {pinging ? 'Pinging…' : 'Yes, ping all'}
          </Button>
          <Button variant="soft" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
