import {
  createRequestId,
  createTraceHeaders,
  formatLogPrefix,
  redactString,
  redactValue,
  type LogLevel,
} from '@super-os/contracts';

export type ClientLogLevel = LogLevel;
export { createRequestId, createTraceHeaders };

export interface ClientLogger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

export function logClientEvent(
  level: ClientLogLevel,
  scope: string,
  message: string,
  meta?: Record<string, unknown>,
): void {
  const safeMessage = redactString(message);
  const safeMeta = meta
    ? (redactValue(meta) as Record<string, unknown>)
    : undefined;
  const requestId =
    typeof safeMeta?.requestId === 'string' ? safeMeta.requestId : undefined;
  const prefix = formatLogPrefix(level, { scope, requestId });
  const writer =
    level === 'error'
      ? console.error
      : level === 'warn'
        ? console.warn
        : level === 'debug'
          ? console.debug
          : console.info;

  if (safeMeta && Object.keys(safeMeta).length > 0) {
    writer(`${prefix} ${safeMessage}`, safeMeta);
  } else {
    writer(`${prefix} ${safeMessage}`);
  }
}

export function createClientLogger(scope: string): ClientLogger {
  return {
    debug: (message, meta) => logClientEvent('debug', scope, message, meta),
    info: (message, meta) => logClientEvent('info', scope, message, meta),
    warn: (message, meta) => logClientEvent('warn', scope, message, meta),
    error: (message, meta) => logClientEvent('error', scope, message, meta),
  };
}

export async function tracedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  scope = 'api',
): Promise<Response> {
  const { requestId, traceId, headers: traceHeaders } = createTraceHeaders();
  const merged = new Headers(init.headers);
  if (!merged.has('x-request-id')) {
    merged.set('x-request-id', traceHeaders['x-request-id']);
  }
  if (!merged.has('traceparent')) {
    merged.set('traceparent', traceHeaders.traceparent);
  }

  const method = (init.method ?? 'GET').toUpperCase();
  const rawUrl = typeof input === 'string' ? input : input.toString();
  const path = rawUrl.split('?')[0];
  const start = Date.now();

  try {
    const res = await fetch(input, {
      credentials: 'include',
      ...init,
      headers: merged,
    });
    const durationMs = Date.now() - start;
    const responseReqId = res.headers.get('x-request-id') ?? requestId;
    if (!res.ok) {
      logClientEvent(
        'warn',
        scope,
        `${method} ${path} ${res.status} ${durationMs}ms`,
        {
          requestId: responseReqId,
          traceId,
          status: res.status,
          durationMs,
        },
      );
    } else {
      logClientEvent(
        'debug',
        scope,
        `${method} ${path} ${res.status} ${durationMs}ms`,
        {
          requestId: responseReqId,
          traceId,
          status: res.status,
          durationMs,
        },
      );
    }
    return res;
  } catch (err) {
    const durationMs = Date.now() - start;
    const isAbort =
      init.signal?.aborted ||
      (err instanceof Error && err.name === 'AbortError');
    if (isAbort) {
      logClientEvent('debug', scope, `${method} ${path} aborted`, {
        requestId,
        traceId,
        durationMs,
      });
    } else {
      logClientEvent('error', scope, `${method} ${path} network error`, {
        requestId,
        traceId,
        durationMs,
        error: err instanceof Error ? err.message : String(err),
      });
    }
    throw err;
  }
}
