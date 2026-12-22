export type DatabaseDriver = 'firebase' | 'memory';

export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3';
export type TaskStatus = 'open' | 'done' | 'dropped';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskEntity extends BaseEntity {
  title: string;
  folder: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes?: string;
}

export interface CreateTaskInput {
  title: string;
  folder: string;
  priority?: TaskPriority;
  notes?: string;
}

export interface UpdateTaskInput {
  title?: string;
  folder?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  notes?: string;
}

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

export interface HealthResponse {
  status: 'ok';
  service: string;
  databaseDriver: DatabaseDriver;
  timestamp: string;
}
