'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PortEntity } from '@super-os/contracts';
import { useToast } from '@super-os/ui';
import { deletePortRequest, fetchPorts, pingAllPorts, pingOnePort } from './portsApi';

export function usePortsMonitor(apiBase: string, portsRefreshSec: number) {
  const { toast } = useToast();
  const [ports, setPorts] = useState<PortEntity[]>([]);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pingingAll, setPingingAll] = useState(false);
  const [pingingIds, setPingingIds] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const pingAll = useCallback(
    async (notify = false) => {
      setPingingAll(true);
      try {
        const data = await pingAllPorts(apiBase);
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
        if (notify) toast({ tone: 'danger', title: 'Ping failed', description: msg });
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
        const updated = await pingOnePort(apiBase, id);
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
        await deletePortRequest(apiBase, port.id);
        setPorts((prev) => prev.filter((p) => p.id !== port.id));
        setError(null);
        toast({ tone: 'info', title: 'Service removed', description: port.name });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to remove service';
        setError(msg);
        toast({ tone: 'danger', title: 'Remove failed', description: msg });
      }
    },
    [apiBase, toast],
  );

  const upsertPort = useCallback((saved: PortEntity, isEdit: boolean) => {
    setPorts((prev) =>
      isEdit ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved],
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchPorts(apiBase, controller.signal)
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

  return {
    ports,
    loading,
    pingingAll,
    pingingIds,
    error,
    counts,
    checkedLabel,
    pingAll,
    pingOne,
    deletePort,
    upsertPort,
  };
}
