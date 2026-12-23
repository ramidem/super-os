import { apiFetchJson } from '@super-os/ui';
import type {
  CreateMcpKeyInput,
  CreateMcpKeyResponse,
  McpKeyEntity,
} from '@super-os/contracts';

export function listMcpKeys(
  apiBase: string,
  signal?: AbortSignal,
): Promise<McpKeyEntity[]> {
  return apiFetchJson<McpKeyEntity[]>(
    `${apiBase}/mcp-keys`,
    { signal, cache: 'no-store' },
    'mcp-keys',
  );
}

export function createMcpKey(
  apiBase: string,
  input: CreateMcpKeyInput,
): Promise<CreateMcpKeyResponse> {
  return apiFetchJson<CreateMcpKeyResponse>(
    `${apiBase}/mcp-keys`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    'mcp-keys',
  );
}

export function revokeMcpKey(
  apiBase: string,
  id: string,
): Promise<McpKeyEntity> {
  return apiFetchJson<McpKeyEntity>(
    `${apiBase}/mcp-keys/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    'mcp-keys',
  );
}
