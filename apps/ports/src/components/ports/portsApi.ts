import { getAuthHeaders } from '@super-os/ui';
import type { PortEntity, PortsResponse } from '@super-os/contracts';

export async function fetchPorts(apiBase: string, signal?: AbortSignal): Promise<PortsResponse> {
  const res = await fetch(`${apiBase}/ports`, {
    cache: 'no-store',
    credentials: 'include',
    signal,
    headers: await getAuthHeaders(),
  });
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
  const res = await fetch(endpoint, {
    method: editingId ? 'PATCH' : 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(await getAuthHeaders()) },
    body: JSON.stringify(payload),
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
  return (await res.json()) as PortEntity;
}

export async function pingAllPorts(apiBase: string): Promise<PortsResponse> {
  const res = await fetch(`${apiBase}/ports/ping`, {
    method: 'POST',
    credentials: 'include',
    headers: await getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`Ping failed (${res.status})`);
  return (await res.json()) as PortsResponse;
}

export async function pingOnePort(apiBase: string, id: string): Promise<PortEntity> {
  const res = await fetch(`${apiBase}/ports/${encodeURIComponent(id)}/ping`, {
    method: 'POST',
    credentials: 'include',
    headers: await getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`Ping failed (${res.status})`);
  return (await res.json()) as PortEntity;
}

export async function deletePortRequest(apiBase: string, id: string): Promise<void> {
  const res = await fetch(`${apiBase}/ports/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: await getAuthHeaders(),
  });
  if (!res.ok) throw new Error(`Delete failed (${res.status})`);
}
