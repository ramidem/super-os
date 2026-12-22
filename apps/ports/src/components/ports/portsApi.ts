import { getAuthHeaders, tracedFetch } from '@super-os/ui';
import type { PortEntity, PortsResponse } from '@super-os/contracts';

export async function fetchPorts(apiBase: string, signal?: AbortSignal): Promise<PortsResponse> {
  const res = await tracedFetch(
    `${apiBase}/ports`,
    {
      cache: 'no-store',
      signal,
      headers: await getAuthHeaders(),
    },
    'ports',
  );
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()) as PortsResponse;
}

export async function savePortRequest(
  apiBase: string,
  payload: { name: string; url: string },
  editingId?: string,
): Promise<PortEntity> {
  const endpoint = editingId
    ? `${apiBase}/ports/${encodeURIComponent(editingId)}`
    : `${apiBase}/ports`;
  const res = await tracedFetch(
    endpoint,
    {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) },
      body: JSON.stringify(payload),
    },
    'ports',
  );
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    const msg = Array.isArray(body?.message)
      ? body.message.join(', ')
      : body?.message;
    throw new Error(msg ?? `API returned ${res.status}`);
  }
  return (await res.json()) as PortEntity;
}

export async function pingAllPorts(apiBase: string): Promise<PortsResponse> {
  const res = await tracedFetch(
    `${apiBase}/ports/ping`,
    {
      method: 'POST',
      headers: await getAuthHeaders(),
    },
    'ports',
  );
  if (!res.ok) throw new Error(`Ping failed (${res.status})`);
  return (await res.json()) as PortsResponse;
}

export async function pingOnePort(apiBase: string, id: string): Promise<PortEntity> {
  const res = await tracedFetch(
    `${apiBase}/ports/${encodeURIComponent(id)}/ping`,
    {
      method: 'POST',
      headers: await getAuthHeaders(),
    },
    'ports',
  );
  if (!res.ok) throw new Error(`Ping failed (${res.status})`);
  return (await res.json()) as PortEntity;
}

export async function deletePortRequest(apiBase: string, id: string): Promise<void> {
  const res = await tracedFetch(
    `${apiBase}/ports/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    },
    'ports',
  );
  if (!res.ok) throw new Error(`Delete failed (${res.status})`);
}
