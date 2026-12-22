'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PortEntity, PortsResponse } from '@super-os/contracts';
import {
  useMutation,
  useQuery,
  useQueryClient,
  useToast,
} from '@super-os/ui';
import {
  deletePortRequest,
  fetchPorts,
  pingAllPorts,
  pingOnePort,
} from '../../lib/api/ports';

export function usePortsMonitor(apiBase: string, portsRefreshSec: number) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => ['ports', apiBase] as const, [apiBase]);
  const [pingingIds, setPingingIds] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  const portsQuery = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchPorts(apiBase, signal),
  });

  const pingAllMutation = useMutation({
    mutationFn: () => pingAllPorts(apiBase),
    onSuccess: (data) => {
      queryClient.setQueryData<PortsResponse>(queryKey, data);
      setActionError(null);
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : 'Unable to ping services',
      );
    },
  });

  const pingOneMutation = useMutation({
    mutationFn: (id: string) => pingOnePort(apiBase, id),
    onMutate: (id) => {
      setPingingIds((prev) => ({ ...prev, [id]: true }));
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<PortsResponse>(queryKey, (prev) => ({
        ports: (prev?.ports ?? []).map((p) =>
          p.id === updated.id ? updated : p,
        ),
        checkedAt: updated.lastCheckedAt ?? new Date().toISOString(),
      }));
      setActionError(null);
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : 'Unable to ping service',
      );
    },
    onSettled: (_data, _err, id) => {
      setPingingIds((prev) => ({ ...prev, [id]: false }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (port: PortEntity) => deletePortRequest(apiBase, port.id),
    onSuccess: (_data, port) => {
      queryClient.setQueryData<PortsResponse>(queryKey, (prev) => ({
        ports: (prev?.ports ?? []).filter((p) => p.id !== port.id),
        checkedAt: prev?.checkedAt ?? new Date().toISOString(),
      }));
      setActionError(null);
      toast({ tone: 'info', title: 'Service removed', description: port.name });
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : 'Unable to remove service';
      setActionError(msg);
      toast({ tone: 'danger', title: 'Remove failed', description: msg });
    },
  });

  const pingAll = useCallback(
    async (notify = false) => {
      try {
        const data = await pingAllMutation.mutateAsync();
        if (notify) {
          const nextPorts = Array.isArray(data.ports) ? data.ports : [];
          const down = nextPorts.filter((p) => p.lastStatus === 'down').length;
          toast({
            tone: down > 0 ? 'warn' : 'success',
            title:
              down > 0 ? `${down} service(s) offline` : 'All services online',
            description: `Pinged ${nextPorts.length} service(s).`,
          });
        }
      } catch (err) {
        if (notify) {
          const msg =
            err instanceof Error ? err.message : 'Unable to ping services';
          toast({ tone: 'danger', title: 'Ping failed', description: msg });
        }
      }
    },
    [pingAllMutation, toast],
  );

  const pingOne = useCallback(
    async (id: string, notify = true) => {
      try {
        const updated = await pingOneMutation.mutateAsync(id);
        if (notify) {
          const detail = [
            typeof updated.lastStatusCode === 'number'
              ? `HTTP ${updated.lastStatusCode}`
              : null,
            typeof updated.lastLatencyMs === 'number'
              ? `${updated.lastLatencyMs}ms`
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
        if (notify) {
          const msg =
            err instanceof Error ? err.message : 'Unable to ping service';
          toast({ tone: 'danger', title: 'Ping failed', description: msg });
        }
      }
    },
    [pingOneMutation, toast],
  );

  const deletePort = useCallback(
    async (port: PortEntity) => {
      try {
        await deleteMutation.mutateAsync(port);
      } catch {
        // handled in mutation onError
      }
    },
    [deleteMutation],
  );

  const upsertPort = useCallback(
    (saved: PortEntity, isEdit: boolean) => {
      queryClient.setQueryData<PortsResponse>(queryKey, (prev) => ({
        ports: isEdit
          ? (prev?.ports ?? []).map((p) => (p.id === saved.id ? saved : p))
          : [...(prev?.ports ?? []), saved],
        checkedAt: prev?.checkedAt ?? new Date().toISOString(),
      }));
    },
    [queryClient, queryKey],
  );

  const ports = useMemo(
    () => (Array.isArray(portsQuery.data?.ports) ? portsQuery.data.ports : []),
    [portsQuery.data],
  );
  const checkedAt = portsQuery.data?.checkedAt ?? null;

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

  const loadError = portsQuery.error
    ? portsQuery.error instanceof Error
      ? portsQuery.error.message
      : 'Unable to reach API'
    : null;

  return {
    ports,
    loading: portsQuery.isLoading,
    pingingAll: pingAllMutation.isPending,
    pingingIds,
    error: actionError ?? loadError,
    counts,
    checkedLabel,
    pingAll,
    pingOne,
    deletePort,
    upsertPort,
  };
}
