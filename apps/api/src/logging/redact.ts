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

export function redactValue(value: unknown, seen = new WeakSet<object>()): unknown {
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
