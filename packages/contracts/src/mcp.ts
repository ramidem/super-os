import type { BaseEntity } from './common';

export type McpKeyScope =
  | 'health:read'
  | 'ports:read'
  | 'ports:write'
  | 'tasks:read'
  | 'tasks:write';

export const ALL_MCP_KEY_SCOPES: readonly McpKeyScope[] = [
  'health:read',
  'ports:read',
  'ports:write',
  'tasks:read',
  'tasks:write',
];

export interface McpKeyEntity extends BaseEntity {
  label: string;
  prefix: string;
  scopes: McpKeyScope[];
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface McpKeyRecord extends McpKeyEntity {
  tokenHash: string;
}

export interface CreateMcpKeyInput {
  label: string;
  scopes?: McpKeyScope[];
}

export interface CreateMcpKeyResponse {
  key: McpKeyEntity;
  token: string;
}
