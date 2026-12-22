import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
} from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { IncomingMessage } from 'node:http';
import { loadEnv, type AppEnv } from '../config/env';

export interface DecodedOwnerToken {
  email?: string;
  email_verified?: boolean;
}

export type IdTokenVerifier = (idToken: string) => Promise<DecodedOwnerToken>;

export const ID_TOKEN_VERIFIER = Symbol('ID_TOKEN_VERIFIER');

function getOrInitFirebaseApp(env: AppEnv): App {
  const existing = getApps()[0];
  if (existing) return existing;

  if (
    env.firebase.projectId &&
    env.firebase.clientEmail &&
    env.firebase.privateKey &&
    !env.firebase.privateKey.includes('REPLACE_ME')
  ) {
    return initializeApp({
      credential: cert({
        projectId: env.firebase.projectId,
        clientEmail: env.firebase.clientEmail,
        privateKey: env.firebase.privateKey,
      }),
      projectId: env.firebase.projectId,
    });
  }

  return initializeApp({
    credential: applicationDefault(),
    projectId: env.firebase.projectId,
  });
}

@Injectable()
export class OwnerAuthGuard implements CanActivate {
  constructor(
    @Optional()
    @Inject(ID_TOKEN_VERIFIER)
    private readonly verifyToken?: IdTokenVerifier,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const env = loadEnv();
    if (!env.requireAuth) {
      return true;
    }

    if (!env.ownerEmail) {
      throw new UnauthorizedException('Owner email is not configured.');
    }

    const req = context.switchToHttp().getRequest<IncomingMessage>();
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException('Unauthorized.');
    }

    const token = header.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Unauthorized.');
    }

    let decoded: DecodedOwnerToken;
    try {
      const verifier: IdTokenVerifier =
        this.verifyToken ??
        ((idToken) => getAuth(getOrInitFirebaseApp(env)).verifyIdToken(idToken));
      decoded = await verifier(token);
    } catch {
      throw new UnauthorizedException('Unauthorized.');
    }

    if (
      decoded.email_verified !== true ||
      decoded.email?.trim().toLowerCase() !== env.ownerEmail
    ) {
      throw new UnauthorizedException('Unauthorized.');
    }

    return true;
  }
}
