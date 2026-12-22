import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { MemoryMcpKeyRepository } from '../mcp-keys/memory-mcp-key.repository';
import { McpKeysService } from '../mcp-keys/mcp-keys.service';
import { McpAuthGuard, type McpAuthenticatedRequest } from './mcp-auth.guard';

function mockContext(
  headers: Record<string, string | undefined>,
): { ctx: ExecutionContext; req: McpAuthenticatedRequest } {
  const req = { headers } as unknown as McpAuthenticatedRequest;
  const ctx = {
    switchToHttp: () => ({
      getRequest: () => req,
    }),
  } as unknown as ExecutionContext;
  return { ctx, req };
}

describe('McpAuthGuard', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NODE_ENV;
    delete process.env.REQUIRE_AUTH;
    delete process.env.MCP_API_TOKEN;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('allows requests when MCP_API_TOKEN is unset in local dev', async () => {
    const guard = new McpAuthGuard();
    const { ctx } = mockContext({});
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
  });

  it('rejects requests when MCP_API_TOKEN is unset and requireAuth is enabled', async () => {
    process.env.REQUIRE_AUTH = 'true';
    const guard = new McpAuthGuard();
    const { ctx } = mockContext({});
    await expect(guard.canActivate(ctx)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects missing or wrong Bearer token when MCP_API_TOKEN is set', async () => {
    process.env.MCP_API_TOKEN = 'secret-token';
    const guard = new McpAuthGuard();

    await expect(guard.canActivate(mockContext({}).ctx)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(
      guard.canActivate(
        mockContext({ authorization: 'Bearer wrong-token' }).ctx,
      ),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('allows matching Bearer token when MCP_API_TOKEN is set', async () => {
    process.env.MCP_API_TOKEN = 'secret-token';
    const guard = new McpAuthGuard();

    const { ctx, req } = mockContext({ authorization: 'Bearer secret-token' });
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(req.mcpKey?.label).toBe('env-token');
  });

  it('validates DB-backed sos_ tokens and rejects revoked ones', async () => {
    process.env.REQUIRE_AUTH = 'true';
    const service = new McpKeysService(new MemoryMcpKeyRepository());
    const { key, token } = await service.create({
      label: 'cursor',
      scopes: ['ports:read'],
    });
    const guard = new McpAuthGuard(service);

    const { ctx, req } = mockContext({ authorization: `Bearer ${token}` });
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(req.mcpKey?.label).toBe('cursor');
    expect(req.mcpKey?.scopes).toEqual(['ports:read']);

    await service.revoke(key.id);
    await expect(
      guard.canActivate(mockContext({ authorization: `Bearer ${token}` }).ctx),
    ).rejects.toThrow(UnauthorizedException);
  });
});
