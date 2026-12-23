import { Inject, Injectable, Logger } from '@nestjs/common';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { McpKeyScope } from '@super-os/contracts';
import { z } from 'zod';
import type { AppEnv } from '../../config/env';
import { APP_ENV } from '../../database/tokens';
import { PortsService } from '../ports/ports.service';
import { TasksService } from '../tasks/tasks.service';
import type { McpRequestContext } from './mcp-auth.guard';

function jsonResult(data: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
  };
}

function errorResult(err: unknown) {
  const message = err instanceof Error ? err.message : 'Unexpected error';
  return {
    isError: true,
    content: [{ type: 'text' as const, text: message }],
  };
}

@Injectable()
export class McpService {
  private readonly logger = new Logger(McpService.name);

  constructor(
    @Inject(APP_ENV) private readonly env: AppEnv,
    private readonly tasksService: TasksService,
    private readonly portsService: PortsService,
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
        new Error(
          `Forbidden: missing scope "${requiredScope}" for "${toolName}".`,
        ),
      );
    }

    this.logger.log(`agent=${mcpKey?.label ?? 'local'} tool=${toolName}`);
    try {
      return jsonResult(await fn());
    } catch (err) {
      return errorResult(err);
    }
  }

  createServer(mcpKey?: McpRequestContext): McpServer {
    const server = new McpServer({
      name: 'super-os-api',
      version: '0.1.0',
    });

    const hasScope = (scope: McpKeyScope) =>
      !mcpKey || mcpKey.scopes.includes(scope);

    if (hasScope('health:read')) {
      server.registerTool(
        'health_check',
        {
          title: 'Health Check',
          description: 'Return Super OS API status and active database driver.',
        },
        async () =>
          this.runTool('health_check', 'health:read', mcpKey, async () => ({
            status: 'ok',
            service: 'super-os-api',
            databaseDriver: this.env.databaseDriver,
            timestamp: new Date().toISOString(),
          })),
      );
    }

    if (hasScope('ports:read')) {
      server.registerTool(
        'ports_list',
        {
          title: 'List Monitored Ports',
          description: 'List saved service names, URLs, and last ping status.',
        },
        async () =>
          this.runTool('ports_list', 'ports:read', mcpKey, () =>
            this.portsService.list(),
          ),
      );
    }

    if (hasScope('ports:write')) {
      server.registerTool(
        'ports_add',
        {
          title: 'Add Monitored Port',
          description: 'Add a service name and http(s) URL to monitor.',
          inputSchema: {
            name: z.string().min(1),
            url: z.string().url(),
          },
        },
        async (input) =>
          this.runTool('ports_add', 'ports:write', mcpKey, () =>
            this.portsService.create(input),
          ),
      );

      server.registerTool(
        'ports_update',
        {
          title: 'Update Monitored Port',
          description:
            'Update a monitored service by id (name, URL, or status reported by n8n).',
          inputSchema: {
            id: z.string().min(1),
            name: z.string().min(1).optional(),
            url: z.string().url().optional(),
            expectedStatus: z.number().int().min(100).max(599).nullable().optional(),
            lastStatus: z.enum(['up', 'down', 'unknown']).optional(),
            lastStatusCode: z.number().int().nullable().optional(),
            lastLatencyMs: z.number().min(0).nullable().optional(),
            lastCheckedAt: z.string().min(1).nullable().optional(),
          },
        },
        async ({ id, ...patch }) =>
          this.runTool('ports_update', 'ports:write', mcpKey, () =>
            this.portsService.update(id, patch),
          ),
      );

      server.registerTool(
        'ports_delete',
        {
          title: 'Delete Monitored Port',
          description: 'Remove a monitored service by id.',
          inputSchema: {
            id: z.string().min(1),
          },
        },
        async ({ id }) =>
          this.runTool('ports_delete', 'ports:write', mcpKey, () =>
            this.portsService.remove(id),
          ),
      );

      server.registerTool(
        'ports_ping',
        {
          title: 'Ping Monitored Ports',
          description:
            'Ping one saved service by id, or ping all saved services when id is omitted.',
          inputSchema: {
            id: z.string().min(1).optional(),
          },
        },
        async ({ id }) =>
          this.runTool('ports_ping', 'ports:write', mcpKey, () =>
            id ? this.portsService.pingOne(id) : this.portsService.pingAll(),
          ),
      );
    }

    if (hasScope('tasks:read')) {
      server.registerTool(
        'tasks_list',
        {
          title: 'List Tasks',
          description: 'List tasks, optionally filtered by folder.',
          inputSchema: {
            folder: z.string().min(1).optional(),
          },
        },
        async ({ folder }) =>
          this.runTool('tasks_list', 'tasks:read', mcpKey, () =>
            this.tasksService.findAll(folder),
          ),
      );

      server.registerTool(
        'tasks_get',
        {
          title: 'Get Task',
          description: 'Fetch a single task by id.',
          inputSchema: {
            id: z.string().min(1),
          },
        },
        async ({ id }) =>
          this.runTool('tasks_get', 'tasks:read', mcpKey, () =>
            this.tasksService.findById(id),
          ),
      );
    }

    if (hasScope('tasks:write')) {
      server.registerTool(
        'tasks_create',
        {
          title: 'Create Task',
          description: 'Create a new task.',
          inputSchema: {
            title: z.string().min(1),
            folder: z.string().min(1),
            priority: z.enum(['P0', 'P1', 'P2', 'P3', 'P4']).optional(),
            notes: z.string().optional(),
            url: z.string().url().optional(),
            due: z.string().min(1).optional(),
            startDate: z.string().min(1).optional(),
            flagged: z.boolean().optional(),
            tags: z.array(z.string().min(1)).optional(),
            parentId: z.string().min(1).optional(),
          },
        },
        async (input) =>
          this.runTool('tasks_create', 'tasks:write', mcpKey, () =>
            this.tasksService.create(input),
          ),
      );

      server.registerTool(
        'tasks_update',
        {
          title: 'Update Task',
          description: 'Update an existing task by id.',
          inputSchema: {
            id: z.string().min(1),
            title: z.string().min(1).optional(),
            folder: z.string().min(1).optional(),
            priority: z.enum(['P0', 'P1', 'P2', 'P3', 'P4']).optional(),
            status: z.enum(['open', 'done', 'dropped']).optional(),
            notes: z.string().optional(),
            url: z.string().url().nullable().optional(),
            due: z.string().min(1).nullable().optional(),
            startDate: z.string().min(1).nullable().optional(),
            flagged: z.boolean().optional(),
            tags: z.array(z.string().min(1)).optional(),
            parentId: z.string().min(1).nullable().optional(),
          },
        },
        async ({ id, ...patch }) =>
          this.runTool('tasks_update', 'tasks:write', mcpKey, () =>
            this.tasksService.update(id, patch),
          ),
      );

      server.registerTool(
        'tasks_act',
        {
          title: 'Act on Task',
          description:
            'Run a lifecycle action on a task (done, drop, skip, reopen, or migrate).',
          inputSchema: {
            id: z.string().min(1),
            action: z.enum(['done', 'drop', 'skip', 'reopen', 'migrate']),
            folder: z.string().min(1).optional(),
            due: z.string().min(1).nullable().optional(),
          },
        },
        async ({ id, action, folder, due }) =>
          this.runTool('tasks_act', 'tasks:write', mcpKey, () =>
            action === 'migrate' && (folder !== undefined || due !== undefined)
              ? this.tasksService.migrate(id, { folder, due })
              : this.tasksService.act(id, action),
          ),
      );

      server.registerTool(
        'tasks_delete',
        {
          title: 'Delete Task',
          description: 'Delete a task by id.',
          inputSchema: {
            id: z.string().min(1),
          },
        },
        async ({ id }) =>
          this.runTool('tasks_delete', 'tasks:write', mcpKey, () =>
            this.tasksService.remove(id),
          ),
      );
    }

    return server;
  }
}
