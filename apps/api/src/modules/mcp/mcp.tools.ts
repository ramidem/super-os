import type {
  CreateCollectionInput,
  CreateEntryInput,
  CreateGoalInput,
  McpKeyScope,
  UpdateCollectionInput,
  UpdateEntryInput,
} from "@super-os/contracts";
import { z } from "zod";
import type { AppEnv } from "../../config/env";
import type { CollectionsService } from "../collections/collections.service";
import type { EntriesService } from "../entries/entries.service";
import type { GoalsService } from "../goals/goals.service";
import type { ReviewsService } from "../reviews/reviews.service";

export interface McpTool<Shape extends z.ZodRawShape = z.ZodRawShape> {
  name: string;
  title: string;
  description: string;
  scope: McpKeyScope;
  inputSchema: Shape;
  run(args: z.output<z.ZodObject<Shape>>): Promise<unknown>;
}

const tool = <Shape extends z.ZodRawShape>(def: McpTool<Shape>) => def as unknown as McpTool;

const text = z.string().nullable().optional();
const id = { id: z.string().min(1) };
const type = z.enum(["task", "note", "event"]);
const priority = z.enum(["P0", "P1", "P2", "P3", "P4"]);
const status = z.enum(["open", "done", "dropped"]);
const alarm = z.object({
  at: text,
  location: text,
  offsetMinutes: z.number().nullable().optional(),
});
const recurrence = z.object({
  frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
  interval: z.number().int().positive().optional(),
  endDate: text,
  daysOfWeek: z.array(z.number().int()).optional(),
  daysOfMonth: z.array(z.number().int()).optional(),
});

// `satisfies` fails the typecheck when the API contract gains a field these tools do not take.
const entryFields = {
  type: type.optional(),
  folder: z.string().optional(),
  priority: priority.optional(),
  status: status.optional(),
  note: text,
  url: text,
  due: text,
  startDate: text,
  endDate: text,
  allDay: z.boolean().optional(),
  location: text,
  flagged: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  alarms: z.array(alarm).optional(),
  recurrenceRule: recurrence.nullable().optional(),
  parentId: text,
  owner: text,
  source: text,
  weight: z.number().optional(),
  migratedFrom: text,
};

const createEntry = {
  ...entryFields,
  id: z.string().min(1).optional(),
  title: z.string().min(1),
} satisfies Record<keyof Omit<CreateEntryInput, "userId">, z.ZodType>;

const updateEntry = {
  ...entryFields,
  title: z.string().optional(),
  skipped: text,
  moved: z.number().optional(),
  completedAt: text,
  dropped: text,
} satisfies Record<keyof UpdateEntryInput, z.ZodType>;

const filterRules = z.object({
  type: z.array(type).optional(),
  status: z.array(status).optional(),
  tags: z.array(z.string()).optional(),
  folder: z.array(z.string()).optional(),
  priority: z.array(priority).optional(),
  flagged: z.boolean().optional(),
  owner: z.string().optional(),
  dueWindow: z.enum(["overdue", "today", "week", "none"]).optional(),
});

const updateCollection = {
  title: z.string().optional(),
  note: text,
  filterRules: filterRules.nullable().optional(),
  entryIds: z.array(z.string()).optional(),
} satisfies Record<keyof UpdateCollectionInput, z.ZodType>;

const createCollection = {
  ...updateCollection,
  title: z.string().min(1),
} satisfies Record<keyof CreateCollectionInput, z.ZodType>;

const goal = {
  title: z.string().min(1),
  tags: z.array(z.string()).min(1),
  startDate: z.string(),
  endDate: z.string(),
  result: z
    .object({ current: z.number(), target: z.number(), unit: z.string() })
    .nullable()
    .optional(),
} satisfies Record<keyof CreateGoalInput, z.ZodType>;

export interface McpToolDeps {
  env: AppEnv;
  entries: EntriesService;
  collections: CollectionsService;
  goals: GoalsService;
  reviews: ReviewsService;
}

export function mcpTools(
  { env, entries, collections, goals, reviews }: McpToolDeps,
  userId: string,
): McpTool[] {
  return [
    tool({
      name: "health_check",
      title: "Health Check",
      description: "Return Super OS API status and active database driver.",
      scope: "health:read",
      inputSchema: {},
      run: async () => ({
        status: "ok",
        service: "super-os-api",
        databaseDriver: env.databaseDriver,
        timestamp: new Date().toISOString(),
      }),
    }),
    tool({
      name: "entries_list",
      title: "List Entries",
      description: "List entries (task, note, event) with optional folder, state, or type filter.",
      scope: "entries:read",
      inputSchema: {
        folder: z.string().optional(),
        state: z.enum(["open", "done", "dropped", "all"]).optional(),
        type: type.optional(),
      },
      run: (args) => entries.findAll(userId, args.folder, args.state, args.type),
    }),
    tool({
      name: "entries_next",
      title: "Next Task",
      description: "Return the highest-priority open non-skipped task.",
      scope: "entries:read",
      inputSchema: {},
      run: () => entries.findNext(userId),
    }),
    tool({
      name: "entries_get",
      title: "Get Entry",
      description: "Fetch a single entry by ID.",
      scope: "entries:read",
      inputSchema: id,
      run: (args) => entries.findById(args.id, userId),
    }),
    tool({
      name: "entries_create",
      title: "Create Entry",
      description: "Create a task, note, or event entry.",
      scope: "entries:write",
      inputSchema: createEntry,
      run: (args) => entries.create(args, userId),
    }),
    tool({
      name: "entries_update",
      title: "Update Entry",
      description: "Update an entry by ID.",
      scope: "entries:write",
      inputSchema: { ...updateEntry, ...id },
      run: ({ id, ...patch }) => entries.update(id, patch, userId),
    }),
    tool({
      name: "entries_act",
      title: "Act on Task Entry",
      description:
        "Run a lifecycle action (done, drop, skip, reopen, migrate) on a task entry. `folder` and `due` apply to migrate only.",
      scope: "entries:write",
      inputSchema: {
        ...id,
        action: z.enum(["done", "drop", "skip", "reopen", "migrate"]),
        folder: z.string().optional(),
        due: text,
      },
      run: ({ id, action, folder, due }) =>
        action === "migrate"
          ? entries.migrate(id, { folder, due }, userId)
          : entries.act(id, action, userId),
    }),
    tool({
      name: "entries_delete",
      title: "Delete Entry",
      description: "Permanently delete an entry by ID.",
      scope: "entries:write",
      inputSchema: id,
      run: (args) => entries.remove(args.id, userId),
    }),
    tool({
      name: "reminders_check",
      title: "Send Due Reminders",
      description: "Send due reminders to the webhook configured on the server.",
      scope: "entries:write",
      inputSchema: {},
      run: () => entries.fireDueReminders(userId),
    }),
    tool({
      name: "collections_list",
      title: "List Collections",
      description: "List saved smart and manual collections.",
      scope: "entries:read",
      inputSchema: {},
      run: () => collections.findAll(userId),
    }),
    tool({
      name: "collections_get",
      title: "Get Collection",
      description: "Fetch a single collection by ID.",
      scope: "entries:read",
      inputSchema: id,
      run: (args) => collections.findById(args.id, userId),
    }),
    tool({
      name: "collections_create",
      title: "Create Collection",
      description: "Create a smart or manual collection.",
      scope: "entries:write",
      inputSchema: createCollection,
      run: (args) => collections.create(args, userId),
    }),
    tool({
      name: "collections_update",
      title: "Update Collection",
      description: "Update a collection by ID.",
      scope: "entries:write",
      inputSchema: { ...updateCollection, ...id },
      run: ({ id, ...patch }) => collections.update(id, patch, userId),
    }),
    tool({
      name: "collections_delete",
      title: "Delete Collection",
      description: "Permanently delete a collection by ID.",
      scope: "entries:write",
      inputSchema: id,
      run: (args) => collections.remove(args.id, userId),
    }),
    tool({
      name: "goals_list",
      title: "List Goals",
      description:
        "List goals with weekly scores as of `today` (YYYY-MM-DD). `offset` is the viewer's Date.getTimezoneOffset() in minutes.",
      scope: "entries:read",
      inputSchema: { today: z.string(), offset: z.number().optional() },
      run: (args) => goals.list(args.today, args.offset ?? 0, userId),
    }),
    tool({
      name: "goals_create",
      title: "Create Goal",
      description: "Create a goal scored from tasks that carry any of its tags.",
      scope: "entries:write",
      inputSchema: goal,
      run: (args) => goals.create(args, userId),
    }),
    tool({
      name: "goals_update",
      title: "Update Goal",
      description: "Replace a goal's title, tags and dates.",
      scope: "entries:write",
      inputSchema: { ...goal, ...id },
      run: ({ id, ...input }) => goals.update(id, input, userId),
    }),
    tool({
      name: "goals_delete",
      title: "Delete Goal",
      description: "Permanently delete a goal by ID. Its tasks stay.",
      scope: "entries:write",
      inputSchema: id,
      run: (args) => goals.remove(args.id, userId),
    }),
    tool({
      name: "reviews_list",
      title: "List Weekly Reviews",
      description: "List saved weekly reviews.",
      scope: "entries:read",
      inputSchema: {},
      run: () => reviews.list(userId),
    }),
    tool({
      name: "reviews_put",
      title: "Save Weekly Review",
      description: "Create or update a weekly review for YYYY-Www.",
      scope: "entries:write",
      inputSchema: {
        week: z.string().regex(/^\d{4}-W\d{2}$/),
        wentWell: z.string(),
        wentWrong: z.string(),
        toImprove: z.string(),
      },
      run: ({ week, ...input }) => reviews.put(week, input, userId),
    }),
  ];
}
