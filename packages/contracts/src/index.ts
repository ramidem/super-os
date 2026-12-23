export type DatabaseDriver = 'firebase' | 'memory';

export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
export type TaskStatus = 'open' | 'done' | 'dropped';
export type TaskStateFilter = TaskStatus | 'all';
export type TaskAction = 'done' | 'drop' | 'skip' | 'reopen';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInstructionReply {
  at: string;
  by: string;
  text: string;
}

export interface TaskInstruction {
  id: string;
  at: string;
  by: string;
  text: string;
  reply: TaskInstructionReply | null;
}

export interface TaskAlarm {
  at?: string | null;
  location?: string | null;
  offsetMinutes?: number | null;
}

export type TaskRecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface TaskRecurrenceRule {
  frequency: TaskRecurrenceFrequency;
  interval?: number;
  endDate?: string | null;
}

export interface TaskAttachment {
  name: string;
  url: string;
  mimeType?: string | null;
}

export interface PendingInstruction extends TaskInstruction {
  taskId: string;
  title: string;
}

export interface TaskEntity extends BaseEntity {
  title: string;
  folder: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes?: string;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  attachments?: TaskAttachment[];
  owner?: string | null;
  why?: string | null;
  note?: string | null;
  details?: string | null;
  source?: string | null;
  weight?: number;
  skipped?: string | null;
  moved?: number;
  completed?: string | null;
  dropped?: string | null;
  instructions?: TaskInstruction[];
}

export interface CreateTaskInput {
  id?: string;
  title: string;
  folder?: string;
  priority?: TaskPriority;
  notes?: string;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  attachments?: TaskAttachment[];
  owner?: string | null;
  why?: string | null;
  note?: string | null;
  details?: string | null;
  source?: string | null;
  weight?: number;
}

export interface UpdateTaskInput {
  title?: string;
  folder?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  notes?: string;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  attachments?: TaskAttachment[];
  owner?: string | null;
  why?: string | null;
  note?: string | null;
  details?: string | null;
  source?: string | null;
  weight?: number;
  skipped?: string | null;
  moved?: number;
  completed?: string | null;
  dropped?: string | null;
  instructions?: TaskInstruction[];
}

export interface TaskNoteInput {
  text: string;
  by?: string;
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

export type ChecklistScope = 'today' | 'week' | 'month';

export interface ChecklistEntry {
  item: string;
  done: boolean;
}

export interface BriefResponse {
  date?: string;
  goal?: string;
  yesterday?: string;
  focus?: string[];
  checklists: Record<ChecklistScope, ChecklistEntry[]>;
  notes?: string;
  positioning?: string;
  stop?: string;
  review?: string;
  updated?: string;
}

export interface PutBriefInput {
  date?: string;
  goal?: string;
  yesterday?: string;
  focus?: string[];
  checklists?: Partial<Record<ChecklistScope, string[]>>;
  notes?: string;
  positioning?: string;
  stop?: string;
  review?: string;
}

export interface ChecklistMarkInput {
  item: string;
  done: boolean;
}

export interface DayCountsInput {
  [key: string]: number | string | null | undefined;
}

export interface MetricsResponse {
  plan?: unknown;
  targets?: unknown;
  days?: Record<string, Record<string, unknown>> | null;
  weeks?: unknown;
  months?: unknown;
  kpi?: unknown;
}

export type AppThemeMode = 'system' | 'light' | 'dark';
export type AppAccentColor =
  | 'yellow'
  | 'green'
  | 'cyan'
  | 'pink'
  | 'orange'
  | 'purple';
export type SuperAppId = 'os' | 'ports' | 'tasks' | 'design';

export interface AppSettings {
  themeMode: AppThemeMode;
  appAccents: Record<SuperAppId, AppAccentColor>;
  portsRefreshSec: number;
  updatedAt?: string;
}

export interface UpdateAppSettingsInput {
  themeMode?: AppThemeMode;
  appAccents?: Partial<Record<SuperAppId, AppAccentColor>>;
  portsRefreshSec?: number;
}

export type McpKeyScope =
  | 'health:read'
  | 'ports:read'
  | 'ports:write'
  | 'tasks:read'
  | 'tasks:write';

export const ALL_MCP_KEY_SCOPES: readonly McpKeyScope[] = [
  'health:read',
  'ports:read',
  'ports:write',
  'tasks:read',
  'tasks:write',
];

export interface McpKeyEntity extends BaseEntity {
  label: string;
  prefix: string;
  scopes: McpKeyScope[];
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface McpKeyRecord extends McpKeyEntity {
  tokenHash: string;
}

export interface CreateMcpKeyInput {
  label: string;
  scopes?: McpKeyScope[];
}

export interface CreateMcpKeyResponse {
  key: McpKeyEntity;
  token: string;
}

export {
  LOG_CLOUD_SEVERITY,
  LOG_LEVEL_RANK,
  LOG_LEVELS,
  createRequestId,
  createTraceHeaders,
  formatLogPrefix,
  isLogLevel,
  redactString,
  redactValue,
  shouldLogLevel,
} from './logging';
export type {
  LogLevel,
  StructuredLogEntry,
  TraceHeaders,
} from './logging';
