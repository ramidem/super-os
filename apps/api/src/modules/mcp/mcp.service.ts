import { Inject, Injectable, Logger } from "@nestjs/common";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { McpKeyScope } from "@super-os/contracts";
import type { AppEnv } from "../../config/env";
import { APP_ENV } from "../../database/tokens";
import { CollectionsService } from "../collections/collections.service";
import { EntriesService } from "../entries/entries.service";
import { GoalsService } from "../goals/goals.service";
import { ReviewsService } from "../reviews/reviews.service";
import type { McpRequestContext } from "./mcp-auth.guard";
import { mcpTools } from "./mcp.tools";

function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function errorResult(err: unknown) {
  const message = err instanceof Error ? err.message : "Unexpected error";
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

@Injectable()
export class McpService {
  private readonly logger = new Logger(McpService.name);

  constructor(
    @Inject(APP_ENV) private readonly env: AppEnv,
    private readonly entriesService: EntriesService,
    private readonly collectionsService: CollectionsService,
    private readonly reviewsService: ReviewsService,
    private readonly goalsService: GoalsService,
  ) {}

  private async runTool(
    toolName: string,
    requiredScope: McpKeyScope,
    mcpKey: McpRequestContext | undefined,
    fn: () => Promise<unknown>,
  ) {
    if (mcpKey && !mcpKey.scopes.includes(requiredScope)) {
      this.logger.warn(
        `agent=${mcpKey.label} tool=${toolName} denied=missing_scope:${requiredScope}`,
      );
      return errorResult(
        new Error(`Forbidden: missing scope "${requiredScope}" for "${toolName}".`),
      );
    }

    this.logger.log(`agent=${mcpKey?.label ?? "local"} tool=${toolName}`);
    try {
      return jsonResult(await fn());
    } catch (err) {
      return errorResult(err);
    }
  }

  createServer(mcpKey?: McpRequestContext): McpServer {
    const server = new McpServer({
      name: "super-os-api",
      version: "0.3.0",
    });

    const deps = {
      env: this.env,
      entries: this.entriesService,
      collections: this.collectionsService,
      goals: this.goalsService,
      reviews: this.reviewsService,
    };

    for (const { name, scope, run, ...config } of mcpTools(deps, mcpKey?.userId ?? "owner")) {
      if (mcpKey && !mcpKey.scopes.includes(scope)) continue;
      server.registerTool(name, config, (args: Record<string, unknown>) =>
        this.runTool(name, scope, mcpKey, () => run(args)),
      );
    }

    return server;
  }
}
