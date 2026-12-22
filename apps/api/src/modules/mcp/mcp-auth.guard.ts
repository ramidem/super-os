import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { loadEnv } from '../../config/env';

function isAuthorized(req: IncomingMessage, expectedToken?: string): boolean {
  if (!expectedToken) return true;
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return false;
  const provided = header.slice(7).trim();
  const a = Buffer.from(provided);
  const b = Buffer.from(expectedToken);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

@Injectable()
export class McpAuthGuard implements CanActivate {
  private readonly apiToken = loadEnv().mcpApiToken;

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<IncomingMessage>();
    if (!isAuthorized(req, this.apiToken)) {
      throw new UnauthorizedException('Unauthorized.');
    }
    return true;
  }
}
