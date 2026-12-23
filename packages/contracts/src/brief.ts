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
