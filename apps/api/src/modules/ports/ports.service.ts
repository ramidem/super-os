import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CreatePortInput,
  PortEntity,
  PortsResponse,
  UpdatePortInput,
} from '@super-os/contracts';
import { loadEnv } from '../../config/env';
import { PORT_REPOSITORY } from '../../database/tokens';
import type { PortRepository } from './port.repository';

const PING_TIMEOUT_MS = 5000;
const MAX_RETRIES = 1;
const BLOCKED_HOSTS = new Set(['metadata.google.internal', 'metadata']);

function isPrivateOrMetadataHost(hostname: string, blockPrivate: boolean): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (BLOCKED_HOSTS.has(host)) return true;
  if (host === '169' + '.254.169.254') return true;
  if (!blockPrivate) return false;
  if (host === 'localhost' || host === '::1') return true;
  const parts = host.split('.').map(Number);
  if (parts.length === 4 && parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

function normalizeHttpUrl(raw: string, blockPrivate: boolean): string {
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new BadRequestException('URL must be a valid http(s) address.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new BadRequestException('URL must use http:// or https://.');
  }
  if (isPrivateOrMetadataHost(parsed.hostname, blockPrivate)) {
    throw new BadRequestException('Target host is not allowed.');
  }
  return parsed.toString();
}

function normalizeExpectedStatus(value: unknown): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const code = Number(value);
  if (!Number.isInteger(code) || code < 100 || code > 599) {
    throw new BadRequestException('expectedStatus must be an HTTP code (100-599).');
  }
  return code;
}

interface TelemetrySnapshot {
  lastStatus: PortEntity['lastStatus'];
  lastStatusCode: number | null;
  lastLatencyMs: number;
  lastCheckedAt: string;
}

@Injectable()
export class PortsService {
  private readonly blockPrivatePings = loadEnv().blockPrivatePings;
  private readonly telemetry = new Map<string, TelemetrySnapshot>();

  constructor(
    @Inject(PORT_REPOSITORY) private readonly ports: PortRepository,
  ) {}

  private withTelemetry(port: PortEntity): PortEntity {
    const live = this.telemetry.get(port.id);
    if (!live) return port;
    return {
      ...port,
      lastStatus: live.lastStatus,
      lastStatusCode: live.lastStatusCode,
      lastLatencyMs: live.lastLatencyMs,
      lastCheckedAt: live.lastCheckedAt,
    };
  }

  async list(): Promise<PortsResponse> {
    const ports = await this.ports.findAll();
    return {
      ports: ports.map((port) => this.withTelemetry(port)),
      checkedAt: new Date().toISOString(),
    };
  }

  async findById(id: string): Promise<PortEntity> {
    const port = await this.ports.findById(id);
    if (!port) throw new NotFoundException(`Port ${id} not found`);
    return this.withTelemetry(port);
  }

  async create(input: CreatePortInput): Promise<PortEntity> {
    const name = input.name?.trim();
    if (!name) throw new BadRequestException('Name is required.');
    const url = normalizeHttpUrl(input.url ?? '', this.blockPrivatePings);
    const expectedStatus = normalizeExpectedStatus(input.expectedStatus);
    return this.ports.create({
      name,
      url,
      ...(expectedStatus !== undefined ? { expectedStatus } : {}),
    });
  }

  async update(id: string, input: UpdatePortInput): Promise<PortEntity> {
    const patch: UpdatePortInput = {};
    if (input.name !== undefined) {
      const name = input.name.trim();
      if (!name) throw new BadRequestException('Name cannot be empty.');
      patch.name = name;
    }
    if (input.url !== undefined) {
      patch.url = normalizeHttpUrl(input.url, this.blockPrivatePings);
    }
    if (input.expectedStatus !== undefined) {
      patch.expectedStatus = normalizeExpectedStatus(input.expectedStatus);
    }
    if (input.lastStatus !== undefined) {
      patch.lastStatus = input.lastStatus;
    }
    if (input.lastStatusCode !== undefined) {
      patch.lastStatusCode = input.lastStatusCode;
    }
    if (input.lastLatencyMs !== undefined) {
      patch.lastLatencyMs = input.lastLatencyMs;
    }
    if (input.lastCheckedAt !== undefined) {
      patch.lastCheckedAt = input.lastCheckedAt;
    }
    const updated = await this.ports.update(id, patch);
    if (!updated) throw new NotFoundException(`Port ${id} not found`);
    return this.withTelemetry(updated);
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const ok = await this.ports.delete(id);
    if (!ok) throw new NotFoundException(`Port ${id} not found`);
    this.telemetry.delete(id);
    return { deleted: true };
  }

  async pingOne(id: string): Promise<PortEntity> {
    const port = await this.findById(id);
    return this.pingEntity(port);
  }

  async pingAll(): Promise<PortsResponse> {
    const all = await this.ports.findAll();
    const updated = await Promise.all(
      all.map((port) => this.pingEntity(this.withTelemetry(port))),
    );
    return { ports: updated, checkedAt: new Date().toISOString() };
  }

  private async probeOnce(
    url: string,
    expectedStatus?: number | null,
  ): Promise<{ statusCode: number | null; up: boolean }> {
    try {
      let res = await fetch(url, {
        method: 'HEAD',
        redirect: 'follow',
        signal: AbortSignal.timeout(PING_TIMEOUT_MS),
      });
      if (res.status === 405) {
        await res.body?.cancel();
        res = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: AbortSignal.timeout(PING_TIMEOUT_MS),
        });
      }
      await res.body?.cancel();
      const up =
        typeof expectedStatus === 'number'
          ? res.status === expectedStatus
          : res.status < 500;
      return { statusCode: res.status, up };
    } catch {
      return { statusCode: null, up: false };
    }
  }

  private async pingEntity(port: PortEntity): Promise<PortEntity> {
    const startedAt = Date.now();
    let result = await this.probeOnce(port.url, port.expectedStatus);
    if (!result.up && MAX_RETRIES > 0) {
      result = await this.probeOnce(port.url, port.expectedStatus);
    }

    const latencyMs = Math.max(0, Date.now() - startedAt);
    const checkedAt = new Date().toISOString();
    const nextStatus: PortEntity['lastStatus'] = result.up ? 'up' : 'down';

    const snapshot: TelemetrySnapshot = {
      lastStatus: nextStatus,
      lastStatusCode: result.statusCode,
      lastLatencyMs: latencyMs,
      lastCheckedAt: checkedAt,
    };
    this.telemetry.set(port.id, snapshot);

    // Write-on-state-change keeps Firestore Spark writes minimal.
    const changed =
      port.lastStatus !== nextStatus ||
      (port.lastStatusCode ?? null) !== result.statusCode;

    if (changed) {
      const updated = await this.ports.update(port.id, snapshot);
      if (updated) return this.withTelemetry(updated);
    }

    return {
      ...port,
      ...snapshot,
    };
  }
}
