import type { BaseEntity } from './common';

export type PortStatus = 'up' | 'down' | 'unknown';

export interface PortEntity extends BaseEntity {
  name: string;
  url: string;
  expectedStatus?: number | null;
  lastStatus: PortStatus;
  lastStatusCode?: number | null;
  lastLatencyMs?: number | null;
  lastCheckedAt?: string | null;
}

export interface CreatePortInput {
  name: string;
  url: string;
  expectedStatus?: number | null;
}

export interface UpdatePortInput {
  name?: string;
  url?: string;
  expectedStatus?: number | null;
  lastStatus?: PortStatus;
  lastStatusCode?: number | null;
  lastLatencyMs?: number | null;
  lastCheckedAt?: string | null;
}

export interface PortsResponse {
  ports: PortEntity[];
  checkedAt: string;
}
