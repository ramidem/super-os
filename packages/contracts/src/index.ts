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

export interface HealthResponse {
  status: 'ok';
  service: string;
  databaseDriver: DatabaseDriver;
  timestamp: string;
}
