import { getAuthHeaders, tracedFetch } from '@super-os/ui';
import type {
  CreateMcpKeyInput,
  CreateMcpKeyResponse,
  McpKeyEntity,
} from '@super-os/contracts';

async function readErrorMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string | string[] };
    if (Array.isArray(body.message)) return body.message.join(', ');
    if (typeof body.message === 'string') return body.message;
  } catch {
    // ignore parse failure
  }
  return `Request failed (${res.status})`;
}

export async function listMcpKeys(apiBase: string): Promise<McpKeyEntity[]> {
  const headers = await getAuthHeaders();
  const res = await tracedFetch(`${apiBase}/mcp-keys`, { headers }, 'mcp-keys');
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  return (await res.json()) as McpKeyEntity[];
}

export async function createMcpKey(
  apiBase: string,
  input: CreateMcpKeyInput,
): Promise<CreateMcpKeyResponse> {
  const headers = await getAuthHeaders();
  const res = await tracedFetch(
    `${apiBase}/mcp-keys`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(input),
    },
    'mcp-keys',
  );
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  return (await res.json()) as CreateMcpKeyResponse;
}

export async function revokeMcpKey(
  apiBase: string,
  id: string,
): Promise<McpKeyEntity> {
  const headers = await getAuthHeaders();
  const res = await tracedFetch(
    `${apiBase}/mcp-keys/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers,
    },
    'mcp-keys',
  );
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  return (await res.json()) as McpKeyEntity;
}
