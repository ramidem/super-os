import { getAuthHeaders } from '../components/AuthGate';
import { tracedFetch } from './trace';

export class ApiError extends Error {
  readonly status: number;
  readonly requestId?: string;

  constructor(status: number, message: string, requestId?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.requestId = requestId;
  }
}

export async function apiFetchJson<T>(
  input: RequestInfo | URL,
  init: RequestInit = {},
  scope = 'api',
): Promise<T> {
  const authHeaders = await getAuthHeaders();
  const headers = new Headers(init.headers);
  for (const [key, value] of Object.entries(authHeaders)) {
    if (!headers.has(key)) headers.set(key, value);
  }
  if (init.body && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }

  const res = await tracedFetch(input, { ...init, headers }, scope);
  if (!res.ok) {
    const requestId = res.headers.get('x-request-id') ?? undefined;
    let detail = `API returned ${res.status}`;
    try {
      const body = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(body?.message) && body.message.length > 0) {
        detail = body.message.join(', ');
      } else if (typeof body?.message === 'string' && body.message.trim()) {
        detail = body.message;
      }
    } catch {
      // keep fallback HTTP status message
    }
    throw new ApiError(res.status, detail, requestId);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}
