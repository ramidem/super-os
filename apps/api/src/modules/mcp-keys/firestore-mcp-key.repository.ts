import { Injectable } from "@nestjs/common";
import { ALL_MCP_KEY_SCOPES, type McpKeyRecord, type McpKeyScope } from "@super-os/contracts";
import { FirebaseService } from "../../database/firebase/firebase.service";
import { FirestoreBaseRepository } from "../../database/firebase/firestore-base.repository";
import type {
  CreateMcpKeyRecord,
  McpKeyRepository,
  UpdateMcpKeyRecord,
} from "./mcp-key.repository";

const VALID_SCOPES = new Set<string>(ALL_MCP_KEY_SCOPES);

function parseScopes(raw: unknown): McpKeyScope[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((s): s is McpKeyScope => typeof s === "string" && VALID_SCOPES.has(s));
}

@Injectable()
export class FirestoreMcpKeyRepository
  extends FirestoreBaseRepository<
    McpKeyRecord,
    CreateMcpKeyRecord & Record<string, unknown>,
    UpdateMcpKeyRecord & Record<string, unknown>
  >
  implements McpKeyRepository
{
  protected readonly collectionName = "mcp_keys";

  constructor(firebase: FirebaseService) {
    super(firebase.firestore);
  }

  protected toEntity(id: string, data: Record<string, unknown>): McpKeyRecord {
    return {
      id,
      userId: String(data.userId ?? "owner"),
      label: String(data.label ?? ""),
      prefix: String(data.prefix ?? ""),
      tokenHash: String(data.tokenHash ?? ""),
      scopes: parseScopes(data.scopes),
      lastUsedAt: typeof data.lastUsedAt === "string" ? data.lastUsedAt : null,
      revokedAt: typeof data.revokedAt === "string" ? data.revokedAt : null,
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    };
  }

  override async create(input: CreateMcpKeyRecord): Promise<McpKeyRecord> {
    return super.create({
      ...input,
      lastUsedAt: null,
      revokedAt: null,
    });
  }

  async findByHash(tokenHash: string): Promise<McpKeyRecord | null> {
    const snap = await this.collection.where("tokenHash", "==", tokenHash).limit(1).get();
    const doc = snap.docs[0];
    if (!doc) return null;
    return this.toEntity(doc.id, (doc.data() ?? {}) as Record<string, unknown>);
  }
}
