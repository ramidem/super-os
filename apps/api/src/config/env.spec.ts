import { loadEnv } from './env';

describe('loadEnv', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NODE_ENV;
    delete process.env.REQUIRE_AUTH;
    delete process.env.OWNER_EMAIL;
    delete process.env.DATABASE_DRIVER;
    delete process.env.CORS_ORIGIN;
    delete process.env.PORT;
    delete process.env.MCP_API_TOKEN;
    delete process.env.BLOCK_PRIVATE_PINGS;
    delete process.env.FIREBASE_PRIVATE_KEY;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('uses safe defaults when env vars are unset', () => {
    const env = loadEnv();
    expect(env.databaseDriver).toBe('firebase');
    expect(env.port).toBe(4000);
    expect(env.corsOrigins).toEqual(['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002']);
    expect(env.mcpApiToken).toBeUndefined();
    expect(env.requireAuth).toBe(false);
    expect(env.ownerEmail).toBeUndefined();
    expect(env.blockPrivatePings).toBe(false);
  });

  it('parses memory driver, origins list, flags, and escaped newlines', () => {
    process.env.DATABASE_DRIVER = 'MEMORY';
    process.env.PORT = '4500';
    process.env.CORS_ORIGIN = 'https://a.example.com, https://b.example.com ';
    process.env.MCP_API_TOKEN = '  test-token  ';
    process.env.BLOCK_PRIVATE_PINGS = 'true';
    process.env.FIREBASE_PRIVATE_KEY = 'line1\\nline2';

    const env = loadEnv();
    expect(env.databaseDriver).toBe('memory');
    expect(env.port).toBe(4500);
    expect(env.corsOrigins).toEqual([
      'https://a.example.com',
      'https://b.example.com',
    ]);
    expect(env.mcpApiToken).toBe('test-token');
    expect(env.blockPrivatePings).toBe(true);
    expect(env.firebase.privateKey).toBe('line1\nline2');
  });

  it('falls back to port 4000 for invalid PORT values', () => {
    process.env.PORT = 'not-a-number';
    expect(loadEnv().port).toBe(4000);
    process.env.PORT = '-1';
    expect(loadEnv().port).toBe(4000);
  });

  it('enables requireAuth by default in production and normalizes OWNER_EMAIL', () => {
    process.env.NODE_ENV = 'production';
    process.env.OWNER_EMAIL = '  Owner@Localhost  ';
    const env = loadEnv();
    expect(env.requireAuth).toBe(true);
    expect(env.ownerEmail).toBe('owner@localhost');
  });
});
