export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export const LOG_LEVELS: readonly LogLevel[] = [
  'debug',
  'info',
  'warn',
  'error',
];

export const LOG_LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export const LOG_CLOUD_SEVERITY: Record<LogLevel, string> = {
  debug: 'DEBUG',
  info: 'INFO',
  warn: 'WARNING',
  error: 'ERROR',
};

export function isLogLevel(value: string): value is LogLevel {
  return (LOG_LEVELS as readonly string[]).includes(value);
}

export function shouldLogLevel(level: LogLevel, minLevel: LogLevel): boolean {
  return LOG_LEVEL_RANK[level] >= LOG_LEVEL_RANK[minLevel];
}

export interface StructuredLogEntry {
  severity: string;
  timestamp: string;
  message: string;
  context?: string;
  traceId?: string;
  spanId?: string;
  requestId?: string;
  method?: string;
  path?: string;
  stack?: string;
  meta?: Record<string, unknown>;
  'logging.googleapis.com/trace'?: string;
}

const REDACTED = '[REDACTED]';

const SECRET_KEY_RE =
  /^(authorization|cookie|set-cookie|idtoken|token|apikey|api_key|privatekey|private_key|password|secret|x-api-key)$/i;

const BEARER_RE = /\bBearer\s+[A-Za-z0-9\-._~+/]+=*/gi;
const SOS_KEY_RE = /\bsos_[A-Za-z0-9_-]{8,}\b/g;

export function redactString(value: string): string {
  return value
    .replace(BEARER_RE, `Bearer ${REDACTED}`)
    .replace(SOS_KEY_RE, `sos_${REDACTED}`);
}

export function redactValue(
  value: unknown,
  seen = new WeakSet<object>(),
): unknown {
  if (typeof value === 'string') {
    return redactString(value);
  }
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactString(value.message),
      stack: value.stack ? redactString(value.stack) : undefined,
    };
  }
  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, seen));
  }

  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    out[key] = SECRET_KEY_RE.test(key) ? REDACTED : redactValue(entry, seen);
  }
  return out;
}

function randomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteLength; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createRequestId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${randomHex(4)}-${randomHex(2)}-${randomHex(2)}-${randomHex(2)}-${randomHex(6)}`;
}

export interface TraceHeaders {
  requestId: string;
  traceId: string;
  spanId: string;
  headers: Record<string, string>;
}

export function createTraceHeaders(): TraceHeaders {
  const requestId = createRequestId();
  const traceId = randomHex(16);
  const spanId = randomHex(8);
  return {
    requestId,
    traceId,
    spanId,
    headers: {
      'x-request-id': requestId,
      traceparent: `00-${traceId}-${spanId}-01`,
    },
  };
}

export function formatLogPrefix(
  level: LogLevel,
  options?: { scope?: string; requestId?: string },
): string {
  const parts = [
    `[${LOG_CLOUD_SEVERITY[level]}]`,
    options?.scope ? `[${options.scope}]` : '',
    options?.requestId ? `[${options.requestId.slice(0, 8)}]` : '',
  ].filter(Boolean);
  return parts.join(' ');
}
