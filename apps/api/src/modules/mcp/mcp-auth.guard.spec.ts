import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { McpAuthGuard } from './mcp-auth.guard';

function mockContext(headers: Record<string, string | undefined>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as unknown as ExecutionContext;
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

  it('allows requests when MCP_API_TOKEN is unset in local dev', () => {
    const guard = new McpAuthGuard();
    expect(guard.canActivate(mockContext({}))).toBe(true);
  });

  it('rejects requests when MCP_API_TOKEN is unset and requireAuth is enabled', () => {
    process.env.REQUIRE_AUTH = 'true';
    const guard = new McpAuthGuard();
    expect(() => guard.canActivate(mockContext({}))).toThrow(
      UnauthorizedException,
    );
  });

  it('rejects missing or wrong Bearer token when MCP_API_TOKEN is set', () => {
    process.env.MCP_API_TOKEN = 'secret-token';
    const guard = new McpAuthGuard();

    expect(() => guard.canActivate(mockContext({}))).toThrow(
      UnauthorizedException,
    );
    expect(() =>
      guard.canActivate(mockContext({ authorization: 'Bearer wrong-token' })),
    ).toThrow(UnauthorizedException);
  });

  it('allows matching Bearer token when MCP_API_TOKEN is set', () => {
    process.env.MCP_API_TOKEN = 'secret-token';
    const guard = new McpAuthGuard();

    expect(
      guard.canActivate(mockContext({ authorization: 'Bearer secret-token' })),
    ).toBe(true);
  });
});
