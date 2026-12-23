import { Injectable } from "@nestjs/common";
import type { McpKeyRecord } from "@super-os/contracts";
import { MemoryBaseRepository } from "../../database/memory/memory-base.repository";
import type {
  CreateMcpKeyRecord,
  McpKeyRepository,
  UpdateMcpKeyRecord,
} from "./mcp-key.repository";

@Injectable()
export class MemoryMcpKeyRepository
  extends MemoryBaseRepository<McpKeyRecord, CreateMcpKeyRecord, UpdateMcpKeyRecord>
  implements McpKeyRepository
{
  protected buildEntity(
    id: string,
    input: CreateMcpKeyRecord,
    timestamps: { createdAt: string; updatedAt: string },
  ): McpKeyRecord {
    return {
      id,
      userId: input.userId,
      label: input.label,
      prefix: input.prefix,
      tokenHash: input.tokenHash,
      scopes: [...input.scopes],
      lastUsedAt: null,
      revokedAt: null,
      ...timestamps,
    };
  }

  async findByHash(tokenHash: string): Promise<McpKeyRecord | null> {
    for (const item of this.store.values()) {
      if (item.tokenHash === tokenHash) {
        return item;
      }
    }
    return null;
  }
}
