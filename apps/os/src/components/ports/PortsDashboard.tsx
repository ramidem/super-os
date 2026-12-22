'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PortEntity, PortsResponse } from '@super-os/contracts';
import {
  Button,
  useToast,
} from '@super-os/ui';
import { AddPortSheet, validateName, validateUrl } from './AddPortSheet';
import { AppShellHeader } from '../layout/AppShellHeader';
import { formatInterval } from './PortCard';
import { PortsList } from './PortsList';
import { PortsStats } from './PortsStats';
import { useSettings } from '../settings/SettingsProvider';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

export function PortsDashboard() {
  const { toast } = useToast();
  const { apiBaseUrl, portsRefreshSec } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const [ports, setPorts] = useState<PortEntity[]>([]);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pingingAll, setPingingAll] = useState(false);
  const [pingingIds, setPingingIds] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; url?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);


  const pingAll = useCallback(
    async (notify = false) => {
      setPingingAll(true);
      try {
        const res = await fetch(`${apiBase}/ports/ping`, { method: 'POST' });
        if (!res.ok) throw new Error(`Ping failed (${res.status})`);
        const data = (await res.json()) as PortsResponse;
        const nextPorts = Array.isArray(data.ports) ? data.ports : [];
        setPorts(nextPorts);
        setCheckedAt(data.checkedAt ?? new Date().toISOString());
        setError(null);
        if (notify) {
          const down = nextPorts.filter((p) => p.lastStatus === 'down').length;
          toast({
            tone: down > 0 ? 'warn' : 'success',
            title: down > 0 ? `${down} service(s) offline` : 'All services online',
            description: `Pinged ${nextPorts.length} service(s).`,
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to ping services';
        setError(msg);
        if (notify) {
          toast({ tone: 'danger', title: 'Ping failed', description: msg });
        }
      } finally {
        setPingingAll(false);
      }
    },
    [apiBase, toast],
  );

  const pingOne = useCallback(
    async (id: string, notify = true) => {
      setPingingIds((prev) => ({ ...prev, [id]: true }));
      try {
        const res = await fetch(`${apiBase}/ports/${encodeURIComponent(id)}/ping`, {
          method: 'POST',
        });
        if (!res.ok) throw new Error(`Ping failed (${res.status})`);
        const updated = (await res.json()) as PortEntity;
        setPorts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setCheckedAt(updated.lastCheckedAt ?? new Date().toISOString());
        setError(null);
        if (notify) {
          const detail = [
            typeof updated.lastStatusCode === 'number'
              ? `HTTP ${updated.lastStatusCode}`
              : null,
            typeof updated.lastLatencyMs === 'number'
              ? `${updated.lastLatencyMs} ms`
              : null,
          ]
            .filter(Boolean)
            .join(' · ');
          toast({
            tone: updated.lastStatus === 'up' ? 'success' : 'danger',
            title: `${updated.name} is ${updated.lastStatus}`,
            description: detail || undefined,
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to ping service';
        setError(msg);
        if (notify) {
          toast({ tone: 'danger', title: 'Ping failed', description: msg });
        }
      } finally {
        setPingingIds((prev) => ({ ...prev, [id]: false }));
      }
    },
    [apiBase, toast],
  );

  const deletePort = useCallback(
    async (port: PortEntity) => {
      try {
        const res = await fetch(
          `${apiBase}/ports/${encodeURIComponent(port.id)}`,
          { method: 'DELETE' },
        );
        if (!res.ok) throw new Error(`Delete failed (${res.status})`);
        setPorts((prev) => prev.filter((p) => p.id !== port.id));
        setError(null);
        toast({
          tone: 'info',
          title: 'Service removed',
          description: port.name,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to remove service';
        setError(msg);
        toast({ tone: 'danger', title: 'Remove failed', description: msg });
      }
    },
    [apiBase, toast],
  );

  const handleAdd = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const nextErrors = {
        name: validateName(name),
        url: validateUrl(url),
      };
      setFieldErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
        return;
      }
      if (nextErrors.url) {
        urlRef.current?.focus();
        return;
      }

      setSaving(true);
      setFormError(null);
      try {
        const res = await fetch(`${apiBase}/ports`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim(), url: url.trim() }),
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as {
            message?: string | string[];
          } | null;
          const msg = Array.isArray(body?.message)
            ? body.message.join(', ')
            : body?.message;
          throw new Error(msg ?? `API returned ${res.status}`);
        }
        const created = (await res.json()) as PortEntity;
        setPorts((prev) => [...prev, created]);
        setName('');
        setUrl('');
        setFieldErrors({});
        setSheetOpen(false);
        toast({
          tone: 'success',
          title: 'Service added',
          description: `Pinging ${created.name}…`,
        });
        void pingOne(created.id, false);
      } catch (err) {
        setFormError(err instanceof Error ? err.message : 'Could not save URL');
      } finally {
        setSaving(false);
      }
    },
    [apiBase, name, url, pingOne, toast],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${apiBase}/ports`, { cache: 'no-store', signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`API returned ${res.status}`);
        return (await res.json()) as PortsResponse;
      })
      .then((data) => {
        setPorts(Array.isArray(data.ports) ? data.ports : []);
        setCheckedAt(data.checkedAt ?? new Date().toISOString());
        setError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Unable to reach API');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [apiBase]);

  useEffect(() => {
    if (ports.length === 0 || portsRefreshSec <= 0) return;
    const id = window.setInterval(() => {
      void pingAll(false);
    }, portsRefreshSec * 1000);
    return () => window.clearInterval(id);
  }, [ports.length, portsRefreshSec, pingAll]);

  const counts = useMemo(() => {
    const up = ports.filter((p) => p.lastStatus === 'up').length;
    const down = ports.filter((p) => p.lastStatus === 'down').length;
    return { total: ports.length, up, down };
  }, [ports]);

  const checkedLabel = checkedAt
    ? new Date(checkedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="ports"
        statusPill={`${counts.total} · ${counts.up} online`}
        trailing={
          <div className="ports-actions">
            <Button
              variant="soft"
              onClick={() => void pingAll(true)}
              disabled={pingingAll || ports.length === 0}
              aria-busy={pingingAll}
            >
              {pingingAll ? 'Pinging…' : 'Ping all'}
            </Button>
            <Button variant="accent" onClick={() => setSheetOpen(true)}>
              Add URL
            </Button>
          </div>
        }
      />

      {checkedLabel ? (
        <p className="ports-subtitle" style={{ marginTop: '-0.65rem', marginBottom: '1rem' }} aria-live="polite">
          Updated {checkedLabel} · {formatInterval(portsRefreshSec)}
        </p>
      ) : null}

      <PortsStats total={counts.total} up={counts.up} down={counts.down} error={error} />

      <PortsList
        loading={loading}
        ports={ports}
        pingingIds={pingingIds}
        onAddOpen={() => setSheetOpen(true)}
        onPing={(id) => void pingOne(id)}
        onDelete={(port) => void deletePort(port)}
      />

      <AddPortSheet
        open={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setFormError(null);
          setFieldErrors({});
        }}
        onSubmit={(e) => void handleAdd(e)}
        name={name}
        setName={setName}
        url={url}
        setUrl={setUrl}
        fieldErrors={fieldErrors}
        setFieldErrors={setFieldErrors}
        formError={formError}
        saving={saving}
        nameRef={nameRef}
        urlRef={urlRef}
      />
    </main>
  );
}
