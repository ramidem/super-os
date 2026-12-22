import { AsyncLocalStorage } from 'node:async_hooks';
import { randomBytes, randomUUID } from 'node:crypto';
import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from 'node:http';

export interface RequestContext {
  requestId: string;
  traceId: string;
  spanId: string;
  method: string;
  path: string;
}

const TRACEPARENT_RE = /^00-([0-9a-f]{32})-([0-9a-f]{16})-[0-9a-f]{2}$/i;
const CLOUD_TRACE_RE = /^([0-9a-f]{32})(?:\/(\d+))?(?:;.*)?$/i;
const SAFE_REQUEST_ID_RE = /^[A-Za-z0-9._:-]{1,128}$/;

export const requestContextStorage = new AsyncLocalStorage<RequestContext>();

function firstHeader(
  headers: IncomingHttpHeaders,
  name: string,
): string | undefined {
  const raw = headers[name.toLowerCase()];
  if (typeof raw === 'string') return raw.trim() || undefined;
  if (Array.isArray(raw)) return raw[0]?.trim() || undefined;
  return undefined;
}

function stripQuery(url?: string): string {
  if (!url) return '/';
  const idx = url.indexOf('?');
  return idx === -1 ? url : url.slice(0, idx) || '/';
}

function toHexSpanId(decimal?: string): string {
  if (!decimal) return randomBytes(8).toString('hex');
  try {
    return BigInt(decimal).toString(16).padStart(16, '0').slice(-16);
  } catch {
    return randomBytes(8).toString('hex');
  }
}

export function parseTraceHeaders(headers: IncomingHttpHeaders): {
  requestId: string;
  traceId: string;
  spanId: string;
} {
  const rawRequestId = firstHeader(headers, 'x-request-id');
  const requestId =
    rawRequestId && SAFE_REQUEST_ID_RE.test(rawRequestId)
      ? rawRequestId
      : randomUUID();

  const traceparent = firstHeader(headers, 'traceparent');
  if (traceparent) {
    const match = TRACEPARENT_RE.exec(traceparent);
    if (match) {
      return {
        requestId,
        traceId: match[1].toLowerCase(),
        spanId: match[2].toLowerCase(),
      };
    }
  }

  const cloudTrace = firstHeader(headers, 'x-cloud-trace-context');
  if (cloudTrace) {
    const match = CLOUD_TRACE_RE.exec(cloudTrace);
    if (match) {
      return {
        requestId,
        traceId: match[1].toLowerCase(),
        spanId: toHexSpanId(match[2]),
      };
    }
  }

  return {
    requestId,
    traceId: randomBytes(16).toString('hex'),
    spanId: randomBytes(8).toString('hex'),
  };
}

export function createRequestContext(req: IncomingMessage): RequestContext {
  const { requestId, traceId, spanId } = parseTraceHeaders(req.headers);
  const rawUrl = (req as IncomingMessage & { originalUrl?: string }).originalUrl ?? req.url;
  return {
    requestId,
    traceId,
    spanId,
    method: (req.method ?? 'GET').toUpperCase(),
    path: stripQuery(rawUrl),
  };
}

export function attachRequestIdHeader(
  res: ServerResponse,
  requestId: string,
): void {
  res.setHeader('x-request-id', requestId);
}

export function getRequestContext(): RequestContext | undefined {
  return requestContextStorage.getStore();
}

export function runWithRequestContext<T>(
  ctx: RequestContext,
  fn: () => T,
): T {
  return requestContextStorage.run(ctx, fn);
}
