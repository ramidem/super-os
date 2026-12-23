import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  Optional,
  UnauthorizedException,
} from "@nestjs/common";
import { applicationDefault, cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import type { IncomingMessage } from "node:http";
import { loadEnv, type AppEnv } from "../config/env";

export const SESSION_COOKIE_NAME = "super_os_session";

export interface DecodedOwnerToken {
  uid?: string;
  email?: string;
  name?: string;
  email_verified?: boolean;
}

export interface AuthenticatedRequest extends IncomingMessage {
  userId?: string;
  userEmail?: string;
}

export function getRequestUserId(req?: { userId?: string }): string {
  return req?.userId ?? "owner";
}

export type IdTokenVerifier = (idToken: string) => Promise<DecodedOwnerToken>;
export type SessionCookieVerifier = (cookie: string) => Promise<DecodedOwnerToken>;

export const ID_TOKEN_VERIFIER = Symbol("ID_TOKEN_VERIFIER");

export function readCookie(req: IncomingMessage, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  const parts = header.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export function getOrInitFirebaseApp(env: AppEnv): App {
  const existing = getApps()[0];
  if (existing) return existing;

  if (
    env.firebase.projectId &&
    env.firebase.clientEmail &&
    env.firebase.privateKey &&
    !env.firebase.privateKey.includes("REPLACE_ME")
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
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!env.requireAuth) {
      req.userId = "owner";
      return true;
    }

    if (!env.ownerEmail) {
      throw new UnauthorizedException("Owner email is not configured.");
    }

    const header = req.headers.authorization;
    const bearerToken = header && header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    const sessionCookie = !bearerToken ? readCookie(req, SESSION_COOKIE_NAME) : undefined;

    if (!bearerToken && !sessionCookie) {
      throw new UnauthorizedException("Unauthorized.");
    }

    let decoded: DecodedOwnerToken;
    try {
      if (bearerToken) {
        const verifier: IdTokenVerifier =
          this.verifyToken ??
          ((idToken) => getAuth(getOrInitFirebaseApp(env)).verifyIdToken(idToken));
        decoded = await verifier(bearerToken);
      } else {
        decoded = await getAuth(getOrInitFirebaseApp(env)).verifySessionCookie(
          sessionCookie!,
          true,
        );
      }
    } catch {
      throw new UnauthorizedException("Unauthorized.");
    }

    if (decoded.email_verified !== true || decoded.email?.trim().toLowerCase() !== env.ownerEmail) {
      throw new UnauthorizedException("Unauthorized.");
    }

    req.userId = decoded.uid ?? "owner";
    req.userEmail = decoded.email;
    return true;
  }
}
