import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  attachRequestIdHeader,
  createRequestContext,
  getRequestContext,
  parseTraceHeaders,
  runWithRequestContext,
} from './request-context';

describe('request-context', () => {
  it('parses W3C traceparent and x-request-id', () => {
    const traceId = 'a'.repeat(32);
    const spanId = 'b'.repeat(16);
    const parsed = parseTraceHeaders({
      'x-request-id': 'req-123',
      traceparent: `00-${traceId}-${spanId}-01`,
    });

    expect(parsed).toEqual({
      requestId: 'req-123',
      traceId,
      spanId,
    });
  });

  it('parses x-cloud-trace-context when traceparent is absent', () => {
    const traceId = 'c'.repeat(32);
    const parsed = parseTraceHeaders({
      'x-cloud-trace-context': `${traceId}/12345;o=1`,
    });

    expect(parsed.traceId).toBe(traceId);
    expect(parsed.spanId).toBe('0000000000003039');
    expect(parsed.requestId).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it('generates safe defaults when headers are missing or invalid', () => {
    const parsed = parseTraceHeaders({
      'x-request-id': 'bad\nheader',
      traceparent: 'not-valid',
    });

    expect(parsed.requestId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(parsed.traceId).toMatch(/^[0-9a-f]{32}$/);
    expect(parsed.spanId).toMatch(/^[0-9a-f]{16}$/);
  });

  it('strips query string from path and echoes x-request-id', () => {
    const req = {
      method: 'post',
      url: '/api/tasks?token=secret',
      headers: { 'x-request-id': 'req-abc' },
    } as unknown as IncomingMessage;
    const setHeader = jest.fn();
    const res = { setHeader } as unknown as ServerResponse;

    const ctx = createRequestContext(req);
    attachRequestIdHeader(res, ctx.requestId);

    expect(ctx.method).toBe('POST');
    expect(ctx.path).toBe('/api/tasks');
    expect(setHeader).toHaveBeenCalledWith('x-request-id', 'req-abc');
  });

  it('propagates context through AsyncLocalStorage', async () => {
    const ctx = {
      requestId: 'req-1',
      traceId: 'a'.repeat(32),
      spanId: 'b'.repeat(16),
      method: 'GET',
      path: '/api/health',
    };

    expect(getRequestContext()).toBeUndefined();
    const seen = await runWithRequestContext(ctx, async () => {
      await Promise.resolve();
      return getRequestContext();
    });
    expect(seen).toEqual(ctx);
    expect(getRequestContext()).toBeUndefined();
  });
});
