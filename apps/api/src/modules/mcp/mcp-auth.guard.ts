import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Optional,
  UnauthorizedException,
} from "@nestjs/common";
import { timingSafeEqual } from "node:crypto";
import type { IncomingMessage } from "node:http";
import { ALL_MCP_KEY_SCOPES, type McpKeyScope } from "@super-os/contracts";
import { loadEnv } from "../../config/env";
import { McpKeysService } from "../mcp-keys/mcp-keys.service";

export interface McpRequestContext {
  id: string;
  userId: string;
  label: string;
  scopes: McpKeyScope[];
}

export type McpAuthenticatedRequest = IncomingMessage & {
  mcpKey?: McpRequestContext;
};

function extractBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function matchesEnvToken(provided: string, expectedToken: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expectedToken);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

@Injectable()
export class McpAuthGuard implements CanActivate {
  constructor(@Optional() private readonly mcpKeysService?: McpKeysService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const env = loadEnv();
    const req = context.switchToHttp().getRequest<McpAuthenticatedRequest>();
    const provided = extractBearerToken(req);

    if (provided?.startsWith("sos_")) {
      const key = this.mcpKeysService ? await this.mcpKeysService.validateToken(provided) : null;
      if (!key) {
        throw new UnauthorizedException("Unauthorized.");
      }
      req.mcpKey = {
        id: key.id,
        userId: key.userId,
        label: key.label,
        scopes: key.scopes,
      };
      return true;
    }

    if (env.mcpApiToken) {
      if (!provided || !matchesEnvToken(provided, env.mcpApiToken)) {
        throw new UnauthorizedException("Unauthorized.");
      }
      req.mcpKey = {
        id: "env",
        userId: "owner",
        label: "env-token",
        scopes: [...ALL_MCP_KEY_SCOPES],
      };
      return true;
    }

    if (provided || env.requireAuth) {
      throw new UnauthorizedException("Unauthorized.");
    }

    return true;
  }
}
