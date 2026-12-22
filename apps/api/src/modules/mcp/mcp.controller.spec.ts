import type { McpService } from './mcp.service';
import { McpController } from './mcp.controller';

function mockResponse() {
  return {
    headersSent: false,
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      this.headersSent = true;
    },
    on: jest.fn(),
  };
}

describe('McpController', () => {
  it('returns 405 for unsupported HTTP methods', () => {
    const mcpService = { createServer: jest.fn() } as unknown as McpService;
    const controller = new McpController(mcpService);

    const res = mockResponse();
    controller.handleUnsupported(res as never);
    expect(res.statusCode).toBe(405);
  });
});
