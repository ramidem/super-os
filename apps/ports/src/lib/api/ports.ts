import { apiFetchJson } from '@super-os/ui';
import type { PortEntity, PortsResponse } from '@super-os/contracts';

export function fetchPorts(
  apiBase: string,
  signal?: AbortSignal,
): Promise<PortsResponse> {
  return apiFetchJson<PortsResponse>(
    `${apiBase}/ports`,
    { cache: 'no-store', signal },
    'ports',
  );
}

export function savePortRequest(
  apiBase: string,
  payload: { name: string; url: string },
  editingId?: string,
): Promise<PortEntity> {
  const endpoint = editingId
    ? `${apiBase}/ports/${encodeURIComponent(editingId)}`
    : `${apiBase}/ports`;
  return apiFetchJson<PortEntity>(
    endpoint,
    {
      method: editingId ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    },
    'ports',
  );
}

export function pingAllPorts(apiBase: string): Promise<PortsResponse> {
  return apiFetchJson<PortsResponse>(
    `${apiBase}/ports/ping`,
    { method: 'POST' },
    'ports',
  );
}

export function pingOnePort(apiBase: string, id: string): Promise<PortEntity> {
  return apiFetchJson<PortEntity>(
    `${apiBase}/ports/${encodeURIComponent(id)}/ping`,
    { method: 'POST' },
    'ports',
  );
}

export function deletePortRequest(apiBase: string, id: string): Promise<void> {
  return apiFetchJson<void>(
    `${apiBase}/ports/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    'ports',
  );
}
