'use client';

import { useCallback, useState } from 'react';
import type { PortEntity } from '@super-os/contracts';
import { ActivityIcon, Button, PlusIcon } from '@super-os/ui';
import { AppShellHeader } from '../layout/AppShellHeader';
import { useSettings } from '../settings/SettingsProvider';
import { AddPortSheet } from './AddPortSheet';
import { ConfirmPingAllSheet } from './ConfirmPingAllSheet';
import { formatInterval } from './PortCard';
import { PortsList } from './PortsList';
import { PortsStats } from './PortsStats';
import { usePortForm } from './usePortForm';
import { usePortsMonitor } from './usePortsMonitor';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_LOCAL_URL ?? ''
).replace(/\/$/, '');

export function PortsDashboard() {
  const { apiBaseUrl, portsRefreshSec } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const [confirmPingAll, setConfirmPingAll] = useState(false);

  const monitor = usePortsMonitor(apiBase, portsRefreshSec);
  const { pingOne, upsertPort } = monitor;
  const handleSaved = useCallback(
    (saved: PortEntity, isEdit: boolean) => {
      upsertPort(saved, isEdit);
      void pingOne(saved.id, false);
    },
    [pingOne, upsertPort],
  );
  const form = usePortForm({ apiBase, onSaved: handleSaved });

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="ports"
        statusPill={`${monitor.counts.total} · ${monitor.counts.up} online`}
        trailing={
          <div className="ports-actions">
            <Button
              variant="soft"
              onClick={() => setConfirmPingAll(true)}
              disabled={monitor.pingingAll || monitor.ports.length === 0}
              aria-busy={monitor.pingingAll}
              aria-label="Ping all"
              title="Ping all"
            >
              <ActivityIcon size={15} />
              {monitor.pingingAll ? 'Pinging…' : 'All'}
            </Button>
            <Button variant="accent" onClick={form.openAdd} aria-label="Add URL" title="Add URL">
              <PlusIcon size={15} />
              Link
            </Button>
          </div>
        }
      />

      {monitor.checkedLabel ? (
        <p className="ports-subtitle" aria-live="polite">
          Updated {monitor.checkedLabel} · {formatInterval(portsRefreshSec)}
        </p>
      ) : null}

      <PortsStats
        total={monitor.counts.total}
        up={monitor.counts.up}
        down={monitor.counts.down}
        error={monitor.error}
      />

      <PortsList
        loading={monitor.loading}
        ports={monitor.ports}
        pingingIds={monitor.pingingIds}
        onAddOpen={form.openAdd}
        onPing={(id) => void monitor.pingOne(id)}
        onEdit={form.openEdit}
        onDelete={(port) => void monitor.deletePort(port)}
      />

      <AddPortSheet
        open={form.open}
        title={form.isEdit ? 'Edit service URL' : 'Add service URL'}
        submitLabel={form.isEdit ? 'Save changes' : 'Save & ping'}
        onClose={form.close}
        onSubmit={(e) => void form.handleSubmit(e)}
        name={form.name}
        setName={form.setName}
        url={form.url}
        setUrl={form.setUrl}
        fieldErrors={form.fieldErrors}
        setFieldErrors={form.setFieldErrors}
        formError={form.formError}
        saving={form.saving}
        nameRef={form.nameRef}
        urlRef={form.urlRef}
      />

      <ConfirmPingAllSheet
        open={confirmPingAll}
        count={monitor.ports.length}
        pinging={monitor.pingingAll}
        onClose={() => setConfirmPingAll(false)}
        onConfirm={() => {
          setConfirmPingAll(false);
          void monitor.pingAll(true);
        }}
      />
    </main>
  );
}
