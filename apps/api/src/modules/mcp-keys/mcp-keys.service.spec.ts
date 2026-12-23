import { MemoryMcpKeyRepository } from "./memory-mcp-key.repository";
import { McpKeysService } from "./mcp-keys.service";

describe("McpKeysService", () => {
  it("creates hashed sos_ keys, validates them, and revokes them", async () => {
    const repo = new MemoryMcpKeyRepository();
    const service = new McpKeysService(repo);

    const { key, token } = await service.create({
      label: "grook",
      scopes: ["health:read", "entries:read"],
    });

    expect(token.startsWith("sos_")).toBe(true);
    expect(key.label).toBe("grook");
    expect(key.prefix.startsWith("sos_")).toBe(true);
    expect(key.scopes).toEqual(["health:read", "entries:read"]);
    expect(key.revokedAt).toBeNull();
    expect((key as unknown as Record<string, unknown>).tokenHash).toBeUndefined();

    const stored = await repo.findById(key.id);
    expect(stored?.tokenHash).toBeDefined();
    expect(stored?.tokenHash).not.toBe(token);

    const validated = await service.validateToken(token);
    expect(validated?.id).toBe(key.id);
    expect(validated?.lastUsedAt).not.toBeNull();

    const revoked = await service.revoke(key.id);
    expect(revoked.revokedAt).not.toBeNull();

    const afterRevoke = await service.validateToken(token);
    expect(afterRevoke).toBeNull();
  });
});
