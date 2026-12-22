import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { getAuth } from 'firebase-admin/auth';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv } from '../config/env';
import {
  getOrInitFirebaseApp,
  readCookie,
  SESSION_COOKIE_NAME,
} from './owner-auth.guard';

const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const SESSION_MAX_AGE_SEC = Math.floor(SESSION_MAX_AGE_MS / 1000);

function buildCookieHeader(
  value: string,
  maxAgeSec: number,
  secure: boolean,
): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function setCookie(res: ServerResponse, header: string): void {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', header);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, header]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), header]);
  }
}

@Controller('auth')
export class AuthController {
  @Get('session')
  async getSession(@Req() req: IncomingMessage) {
    const env = loadEnv();
    if (!env.requireAuth) {
      return { authenticated: true, email: env.ownerEmail ?? null };
    }

    const cookie = readCookie(req, SESSION_COOKIE_NAME);
    const authHeader = req.headers.authorization;
    const bearer =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';

    if (!cookie && !bearer) {
      return { authenticated: false, email: null };
    }

    try {
      const auth = getAuth(getOrInitFirebaseApp(env));
      const decoded = bearer
        ? await auth.verifyIdToken(bearer)
        : await auth.verifySessionCookie(cookie!, true);

      const email = decoded.email?.trim().toLowerCase() ?? null;
      if (
        decoded.email_verified !== true ||
        (env.ownerEmail && email !== env.ownerEmail)
      ) {
        return { authenticated: false, email: null };
      }

      return { authenticated: true, email };
    } catch {
      return { authenticated: false, email: null };
    }
  }

  @Post('session')
  async createSession(
    @Body() body: { idToken?: string },
    @Res({ passthrough: true }) res: ServerResponse,
  ) {
    const idToken = body?.idToken?.trim();
    if (!idToken) {
      throw new BadRequestException('idToken is required.');
    }

    const env = loadEnv();
    const auth = getAuth(getOrInitFirebaseApp(env));

    let decoded;
    try {
      decoded = await auth.verifyIdToken(idToken);
    } catch {
      throw new UnauthorizedException('Invalid ID token.');
    }

    const email = decoded.email?.trim().toLowerCase();
    if (
      decoded.email_verified !== true ||
      (env.ownerEmail && email !== env.ownerEmail)
    ) {
      throw new UnauthorizedException('Access restricted.');
    }

    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: SESSION_MAX_AGE_MS,
    });
    setCookie(
      res,
      buildCookieHeader(
        sessionCookie,
        SESSION_MAX_AGE_SEC,
        env.nodeEnv === 'production',
      ),
    );

    return { authenticated: true, email: email ?? null };
  }

  @Delete('session')
  clearSession(@Res({ passthrough: true }) res: ServerResponse) {
    const env = loadEnv();
    setCookie(
      res,
      buildCookieHeader('', 0, env.nodeEnv === 'production'),
    );
    return { authenticated: false, email: null };
  }
}
