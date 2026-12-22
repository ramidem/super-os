import { Inject, Injectable } from '@nestjs/common';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AppEnv } from '../../config/env';
import { APP_ENV } from '../../database/tokens';
import { PortsService } from '../ports/ports.service';
import { TasksService } from '../tasks/tasks.service';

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
  constructor(
    @Inject(APP_ENV) private readonly env: AppEnv,
    private readonly tasksService: TasksService,
    private readonly portsService: PortsService,
  ) {}

  createServer(): McpServer {
    const server = new McpServer({
      name: 'super-os-api',
      version: '0.1.0',
    });

    server.registerTool(
      'health_check',
      {
        title: 'Health Check',
        description: 'Return Super OS API status and active database driver.',
      },
      async () =>
        jsonResult({
          status: 'ok',
          service: 'super-os-api',
          databaseDriver: this.env.databaseDriver,
          timestamp: new Date().toISOString(),
        }),
    );

    server.registerTool(
      'ports_list',
      {
        title: 'List Monitored Ports',
        description: 'List saved service names, URLs, and last ping status.',
      },
      async () => jsonResult(await this.portsService.list()),
    );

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
      async (input) => {
        try {
          return jsonResult(await this.portsService.create(input));
        } catch (err) {
          return errorResult(err);
        }
      },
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
      async ({ id, ...patch }) => {
        try {
          return jsonResult(await this.portsService.update(id, patch));
        } catch (err) {
          return errorResult(err);
        }
      },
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
      async ({ id }) => {
        try {
          return jsonResult(await this.portsService.remove(id));
        } catch (err) {
          return errorResult(err);
        }
      },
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
      async ({ id }) => {
        try {
          return jsonResult(
            id
              ? await this.portsService.pingOne(id)
              : await this.portsService.pingAll(),
          );
        } catch (err) {
          return errorResult(err);
        }
      },
    );

    server.registerTool(
      'tasks_list',
      {
        title: 'List Tasks',
        description: 'List tasks, optionally filtered by folder.',
        inputSchema: {
          folder: z.string().min(1).optional(),
        },
      },
      async ({ folder }) => jsonResult(await this.tasksService.findAll(folder)),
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
      async ({ id }) => {
        try {
          return jsonResult(await this.tasksService.findById(id));
        } catch (err) {
          return errorResult(err);
        }
      },
    );

    server.registerTool(
      'tasks_create',
      {
        title: 'Create Task',
        description: 'Create a new task.',
        inputSchema: {
          title: z.string().min(1),
          folder: z.string().min(1),
          priority: z.enum(['P0', 'P1', 'P2', 'P3']).optional(),
          notes: z.string().optional(),
        },
      },
      async (input) => jsonResult(await this.tasksService.create(input)),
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
          priority: z.enum(['P0', 'P1', 'P2', 'P3']).optional(),
          status: z.enum(['open', 'done', 'dropped']).optional(),
          notes: z.string().optional(),
        },
      },
      async ({ id, ...patch }) => {
        try {
          return jsonResult(await this.tasksService.update(id, patch));
        } catch (err) {
          return errorResult(err);
        }
      },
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
      async ({ id }) => {
        try {
          return jsonResult(await this.tasksService.remove(id));
        } catch (err) {
          return errorResult(err);
        }
      },
    );

    return server;
  }
}
