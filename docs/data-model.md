# super os data model

target schema (migrating from `super-os/packages/contracts/src/index.ts` and `super-os/apps/api/src/modules/`).

```mermaid
erDiagram
  USERS ||--o{ ENTRIES : owns
  USERS ||--o{ COLLECTIONS : owns
  USERS ||--o{ ATTACHMENTS : owns
  USERS ||--o{ MCP_KEYS : owns
  USERS ||--o| APP_SETTINGS : owns
  USERS ||--o{ REVIEWS : writes
  ENTRIES ||--o{ ENTRIES : "parentId (children: task | note)"
  ENTRIES ||--o{ ATTACHMENTS : has
  COLLECTIONS }o..o{ ENTRIES : "groups / filterRules"
  ENTRIES ||..o| REPORT : "computed from"
  REVIEWS }o..o{ ENTRIES : "linkedEntries"

  USERS {
    string id PK
    string email
    string username UK "for @name mentions"
    string name
    string createdAt
    string updatedAt
  }

  ENTRIES {
    string id PK
    string userId FK
    string type "task | note | event"
    string title
    string folder
    string priority "P0 | P1 | P2 | P3 | P4"
    string status "open | done | dropped"
    string note
    string url
    string due
    string startDate
    string endDate
    boolean allDay
    string location
    boolean flagged
    string_array tags
    json alarms
    json recurrenceRule
    string parentId "FK self -> entries.id"
    string owner
    string source
    number weight
    string skipped
    number moved
    string migratedFrom
    string completedAt
    string dropped
    string createdAt
    string updatedAt
  }

  COLLECTIONS {
    string id PK
    string userId FK
    string title
    string note
    json filterRules "type, status, tags, folder, priority, flagged, owner, dueWindow"
    string_array entryIds "optional manual items"
    string createdAt
    string updatedAt
  }

  ATTACHMENTS {
    string id PK
    string userId FK
    string entryId FK "-> entries.id"
    string name
    string mimeType
    number size
    string url
    string createdAt
  }

  MCP_KEYS {
    string id PK
    string userId FK
    string label
    string prefix "sos_..."
    string tokenHash "sha-256 hex, server-only"
    string_array scopes "health:read | entries:read | entries:write"
    string lastUsedAt
    string revokedAt
    string createdAt
    string updatedAt
  }

  APP_SETTINGS {
    string id PK "userId"
    string userId FK
    string themeMode "system | light | dark"
    json appAccents "web, design"
    string updatedAt
  }

  REVIEWS {
    string id PK "userId_YYYY-Www"
    string userId FK
    string week "YYYY-Www"
    string savedAt
    string wentWell
    string wentWrong
    string toImprove
    json linkedEntries "EntryEntity[]"
  }

  REPORT {
    number doneRatePct
    number onTimeRate "nullable"
    number todayProgressPct
    number dropRatePct
    number totalMoved
    number overdueOpenCount
    json folderCounts
    json weeklyFlow
    number netFlow7d
    number urgentMedianDays "nullable"
    number normalMedianDays "nullable"
  }
```

## collections

- `users`: user accounts (`UserEntity`: `id`, `email`, `username`, `name`).
- `entries`: unified items (`EntryEntity`) with `type` (`task | note | event`), `parentId` (FK to `entries.id`), and a single `note` field. includes apple reminders fields (`url`, `startDate`, `flagged`, `tags`, `alarms`, `recurrenceRule`, `parentId` — planned in schema, not yet in `contracts`).
  - nesting rules (`parent` -> allowed `children` via `parentId`):
    - `task` -> `task`, `note`
    - `note` -> `task`, `note`
    - `event` -> `task`, `note`
- `collections`: smart collections/playlists (`CollectionEntity`) with optional saved `filterRules` (`type`, `status`, `tags`, `folder`, `priority`, `flagged`, `owner`, `dueWindow`) and/or manual `entryIds`.
- `attachments`: file/media attachments linked to an entry (`entryId` -> `entries.id`).
- `mcp_keys`: per-agent mcp tokens (`McpKeyRecord`); raw `sos_...` token is shown once on create, only `tokenHash` is stored.
- `app_settings`: persisted theme and accent preferences (`AppSettings`, one per user, keyed by `userId`).
- `reviews`: weekly review records (`WeeklyReviewEntity`, keyed by `${userId}_${week}` where `week` is `YYYY-Www`) with `linkedEntries`.
- `report`: computed on the fly from `entries` (`taskMetricsUtils.ts`), not stored.

## entry interfaces

```ts
export interface TaskAlarm {
  at?: string | null;
  location?: string | null;
  offsetMinutes?: number | null;
}

export interface TaskRecurrenceRule {
  frequency: "daily" | "weekly" | "monthly" | "yearly";
  interval?: number;
  endDate?: string | null;
  daysOfWeek?: number[];
  daysOfMonth?: number[];
}

export interface EntryBase {
  id: string;
  userId: string;
  type: "task" | "note" | "event";
  title: string;
  folder?: string;
  note?: string;
  url?: string;
  tags?: string[];
  flagged?: boolean;
  parentId?: string | null;
  owner?: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskEntry extends EntryBase {
  type: "task";
  folder: string;
  priority: "P0" | "P1" | "P2" | "P3" | "P4";
  status: "open" | "done" | "dropped";
  due?: string;
  startDate?: string;
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule;
  weight?: number;
  skipped?: string;
  moved?: number;
  migratedFrom?: string | null;
  completedAt?: string;
  dropped?: string;
}

export interface NoteEntry extends EntryBase {
  type: "note";
}

export interface EventEntry extends EntryBase {
  type: "event";
  startDate: string;
  endDate?: string;
  allDay?: boolean;
  location?: string;
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule;
}

export type EntryEntity = TaskEntry | NoteEntry | EventEntry;
```
