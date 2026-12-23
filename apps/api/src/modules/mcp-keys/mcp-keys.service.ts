import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import {
  ALL_MCP_KEY_SCOPES,
  type CreateMcpKeyInput,
  type CreateMcpKeyResponse,
  type McpKeyEntity,
  type McpKeyRecord,
  type McpKeyScope,
} from "@super-os/contracts";
import { MCP_KEY_REPOSITORY } from "../../database/tokens";
import type { McpKeyRepository } from "./mcp-key.repository";

const VALID_SCOPES = new Set<string>(ALL_MCP_KEY_SCOPES);

function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

function toPublicEntity(record: McpKeyRecord): McpKeyEntity {
  const { tokenHash: _ignored, ...entity } = record;
  return entity;
}

@Injectable()
export class McpKeysService {
  constructor(@Inject(MCP_KEY_REPOSITORY) private readonly repo: McpKeyRepository) {}

  async list(userId = "owner"): Promise<McpKeyEntity[]> {
    const records = await this.repo.findAll();
    return records
      .filter((r) => r.userId === userId)
      .map(toPublicEntity)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async create(input: CreateMcpKeyInput, userId = "owner"): Promise<CreateMcpKeyResponse> {
    const label = input.label?.trim();
    if (!label) {
      throw new BadRequestException("Key label is required.");
    }

    const scopes: McpKeyScope[] = input.scopes?.length
      ? Array.from(new Set(input.scopes.filter((s): s is McpKeyScope => VALID_SCOPES.has(s))))
      : [...ALL_MCP_KEY_SCOPES];

    if (!scopes.length) {
      throw new BadRequestException("At least one valid scope is required.");
    }

    const rawSecret = randomBytes(32).toString("hex");
    const token = `sos_${rawSecret}`;
    const prefix = `${token.slice(0, 12)}...`;
    const tokenHash = hashToken(token);

    const record = await this.repo.create({
      userId,
      label,
      prefix,
      tokenHash,
      scopes,
    });

    return {
      key: toPublicEntity(record),
      token,
    };
  }

  async revoke(id: string, userId = "owner"): Promise<McpKeyEntity> {
    const existing = await this.repo.findById(id);
    if (!existing || existing.userId !== userId) {
      throw new NotFoundException(`MCP key "${id}" not found.`);
    }
    if (existing.revokedAt) {
      return toPublicEntity(existing);
    }
    const updated = await this.repo.update(id, {
      revokedAt: new Date().toISOString(),
    });
    return toPublicEntity(updated ?? existing);
  }

  async validateToken(rawToken: string): Promise<McpKeyEntity | null> {
    if (!rawToken.startsWith("sos_")) {
      return null;
    }
    const record = await this.repo.findByHash(hashToken(rawToken));
    if (!record || record.revokedAt) {
      return null;
    }
    const now = new Date().toISOString();
    const updated = await this.repo.update(record.id, { lastUsedAt: now });
    return toPublicEntity(updated ?? { ...record, lastUsedAt: now });
  }
}
