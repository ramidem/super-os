import { All, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  McpAuthGuard,
  type McpRequestContext,
} from './mcp-auth.guard';
import { McpService } from './mcp.service';

type JsonRpcRequest = IncomingMessage & {
  body?: unknown;
  mcpKey?: McpRequestContext;
};
type JsonRpcResponse = ServerResponse & {
  headersSent: boolean;
  status: (code: number) => JsonRpcResponse;
  json: (body: unknown) => void;
};

@Controller('mcp')
export class McpController {
  constructor(private readonly mcpService: McpService) {}

  @Post()
  @UseGuards(McpAuthGuard)
  async handlePost(
    @Req() req: JsonRpcRequest,
    @Res() res: JsonRpcResponse,
  ): Promise<void> {
    const server = this.mcpService.createServer(req.mcpKey);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    res.on('close', () => {
      void transport.close();
      void server.close();
    });

    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      if (!res.headersSent) {
        const message =
          err instanceof Error ? err.message : 'Internal server error';
        res.status(500).json({
          jsonrpc: '2.0',
          error: { code: -32603, message },
          id: null,
        });
      }
    }
  }

  @All()
  handleUnsupported(@Res() res: JsonRpcResponse): void {
    res.status(405).json({
      jsonrpc: '2.0',
      error: { code: -32000, message: 'Method not allowed.' },
      id: null,
    });
  }
}
