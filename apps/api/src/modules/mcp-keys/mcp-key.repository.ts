import type { McpKeyRecord, McpKeyScope } from "@super-os/contracts";
import type { BaseRepository } from "../../database/interfaces/base.repository";

export interface CreateMcpKeyRecord {
  userId: string;
  label: string;
  prefix: string;
  tokenHash: string;
  scopes: McpKeyScope[];
}

export interface UpdateMcpKeyRecord {
  lastUsedAt?: string | null;
  revokedAt?: string | null;
}

export interface McpKeyRepository extends BaseRepository<
  McpKeyRecord,
  CreateMcpKeyRecord,
  UpdateMcpKeyRecord
> {
  findByHash(tokenHash: string): Promise<McpKeyRecord | null>;
}
