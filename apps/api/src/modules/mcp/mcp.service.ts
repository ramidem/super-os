import { Inject, Injectable, Logger } from "@nestjs/common";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { McpKeyScope } from "@super-os/contracts";
import { z } from "zod";
import type { AppEnv } from "../../config/env";
import { APP_ENV } from "../../database/tokens";
import { CollectionsService } from "../collections/collections.service";
import { EntriesService } from "../entries/entries.service";
import { ReviewsService } from "../reviews/reviews.service";
import type { McpRequestContext } from "./mcp-auth.guard";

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
      version: "0.2.0",
    });

    const userId = mcpKey?.userId ?? "owner";
    const hasScope = (scope: McpKeyScope) => !mcpKey || mcpKey.scopes.includes(scope);

    if (hasScope("health:read")) {
      server.registerTool(
        "health_check",
        {
          title: "Health Check",
          description: "Return Super OS API status and active database driver.",
        },
        async () =>
          this.runTool("health_check", "health:read", mcpKey, async () => ({
            status: "ok",
            service: "super-os-api",
            databaseDriver: this.env.databaseDriver,
            timestamp: new Date().toISOString(),
          })),
      );
    }

    if (hasScope("entries:read")) {
      server.registerTool(
        "entries_list",
        {
          title: "List Entries",
          description:
            "List entries (task, note, event) with optional folder, state, or type filter.",
          inputSchema: {
            folder: z.string().optional(),
            state: z.enum(["open", "done", "dropped", "all"]).optional(),
            type: z.enum(["task", "note", "event"]).optional(),
          },
        },
        async ({ folder, state, type }) =>
          this.runTool("entries_list", "entries:read", mcpKey, () =>
            this.entriesService.findAll(userId, folder, state, type),
          ),
      );

      server.registerTool(
        "entries_next",
        {
          title: "Next Task",
          description: "Return the highest-priority open non-skipped task.",
        },
        async () =>
          this.runTool("entries_next", "entries:read", mcpKey, () =>
            this.entriesService.findNext(userId),
          ),
      );

      server.registerTool(
        "entries_get",
        {
          title: "Get Entry",
          description: "Fetch a single entry by ID.",
          inputSchema: { id: z.string().min(1) },
        },
        async ({ id }) =>
          this.runTool("entries_get", "entries:read", mcpKey, () =>
            this.entriesService.findById(id, userId),
          ),
      );

      server.registerTool(
        "collections_list",
        {
          title: "List Collections",
          description: "List saved smart and manual collections.",
        },
        async () =>
          this.runTool("collections_list", "entries:read", mcpKey, () =>
            this.collectionsService.findAll(userId),
          ),
      );

      server.registerTool(
        "reviews_list",
        {
          title: "List Weekly Reviews",
          description: "List saved weekly reviews.",
        },
        async () =>
          this.runTool("reviews_list", "entries:read", mcpKey, () =>
            this.reviewsService.list(userId),
          ),
      );
    }

    if (hasScope("entries:write")) {
      server.registerTool(
        "entries_create",
        {
          title: "Create Entry",
          description: "Create a task, note, or event entry.",
          inputSchema: {
            type: z.enum(["task", "note", "event"]).optional(),
            title: z.string().min(1),
            folder: z.string().optional(),
            priority: z.enum(["P0", "P1", "P2", "P3", "P4"]).optional(),
            due: z.string().optional(),
            startDate: z.string().optional(),
            endDate: z.string().optional(),
            allDay: z.boolean().optional(),
            location: z.string().optional(),
            note: z.string().optional(),
            parentId: z.string().optional(),
            tags: z.array(z.string()).optional(),
            flagged: z.boolean().optional(),
            owner: z.string().optional(),
            source: z.string().optional(),
          },
        },
        async (input) =>
          this.runTool("entries_create", "entries:write", mcpKey, () =>
            this.entriesService.create(input, userId),
          ),
      );

      server.registerTool(
        "entries_update",
        {
          title: "Update Entry",
          description: "Update an entry by ID.",
          inputSchema: {
            id: z.string().min(1),
            title: z.string().optional(),
            folder: z.string().optional(),
            priority: z.enum(["P0", "P1", "P2", "P3", "P4"]).optional(),
            status: z.enum(["open", "done", "dropped"]).optional(),
            due: z.string().nullable().optional(),
            startDate: z.string().nullable().optional(),
            endDate: z.string().nullable().optional(),
            allDay: z.boolean().optional(),
            location: z.string().nullable().optional(),
            note: z.string().nullable().optional(),
            parentId: z.string().nullable().optional(),
            tags: z.array(z.string()).optional(),
            flagged: z.boolean().optional(),
            owner: z.string().nullable().optional(),
          },
        },
        async ({ id, ...patch }) =>
          this.runTool("entries_update", "entries:write", mcpKey, () =>
            this.entriesService.update(id, patch, userId),
          ),
      );

      server.registerTool(
        "entries_act",
        {
          title: "Act on Task Entry",
          description:
            "Run a lifecycle action (done, drop, skip, reopen, migrate) on a task entry.",
          inputSchema: {
            id: z.string().min(1),
            action: z.enum(["done", "drop", "skip", "reopen", "migrate"]),
          },
        },
        async ({ id, action }) =>
          this.runTool("entries_act", "entries:write", mcpKey, () =>
            this.entriesService.act(id, action, userId),
          ),
      );

      server.registerTool(
        "reviews_put",
        {
          title: "Save Weekly Review",
          description: "Create or update a weekly review for YYYY-Www.",
          inputSchema: {
            week: z.string().regex(/^\d{4}-W\d{2}$/),
            wentWell: z.string(),
            wentWrong: z.string(),
            toImprove: z.string(),
          },
        },
        async ({ week, ...input }) =>
          this.runTool("reviews_put", "entries:write", mcpKey, () =>
            this.reviewsService.put(week, input, userId),
          ),
      );
    }

    return server;
  }
}
