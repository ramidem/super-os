import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { OwnerAuthGuard } from './owner-auth.guard';

function mockContext(headers: Record<string, string | undefined>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as unknown as ExecutionContext;
}

describe('OwnerAuthGuard', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NODE_ENV;
    delete process.env.REQUIRE_AUTH;
    delete process.env.OWNER_EMAIL;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('allows requests when requireAuth is false', async () => {
    const guard = new OwnerAuthGuard();
    await expect(guard.canActivate(mockContext({}))).resolves.toBe(true);
  });

  it('rejects requests when requireAuth is true and OWNER_EMAIL is unset', async () => {
    process.env.REQUIRE_AUTH = 'true';
    const guard = new OwnerAuthGuard(async () => ({
      email: 'owner@localhost',
      email_verified: true,
    }));
    await expect(
      guard.canActivate(mockContext({ authorization: 'Bearer valid' })),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects missing or invalid Bearer tokens when requireAuth is true', async () => {
    process.env.REQUIRE_AUTH = 'true';
    process.env.OWNER_EMAIL = 'owner@localhost';
    const guard = new OwnerAuthGuard(async () => {
      throw new Error('invalid token');
    });

    await expect(guard.canActivate(mockContext({}))).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(
      guard.canActivate(mockContext({ authorization: 'Bearer bad' })),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects unverified or non-owner emails', async () => {
    process.env.REQUIRE_AUTH = 'true';
    process.env.OWNER_EMAIL = 'owner@localhost';

    const unverified = new OwnerAuthGuard(async () => ({
      email: 'owner@localhost',
      email_verified: false,
    }));
    await expect(
      unverified.canActivate(mockContext({ authorization: 'Bearer tok' })),
    ).rejects.toThrow(UnauthorizedException);

    const otherUser = new OwnerAuthGuard(async () => ({
      email: 'other@localhost',
      email_verified: true,
    }));
    await expect(
      otherUser.canActivate(mockContext({ authorization: 'Bearer tok' })),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('allows verified owner email (case-insensitive)', async () => {
    process.env.REQUIRE_AUTH = 'true';
    process.env.OWNER_EMAIL = 'Owner@Localhost';
    const guard = new OwnerAuthGuard(async () => ({
      email: 'owner@localhost',
      email_verified: true,
    }));

    await expect(
      guard.canActivate(mockContext({ authorization: 'Bearer tok' })),
    ).resolves.toBe(true);
  });
});
