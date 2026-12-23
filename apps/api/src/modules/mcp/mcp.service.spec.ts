import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { AppModule } from "../../app.module";
import { MemoryCollectionRepository } from "../collections/memory-collection.repository";
import { CollectionsController } from "../collections/collections.controller";
import { CollectionsService } from "../collections/collections.service";
import { EntriesController } from "../entries/entries.controller";
import { EntriesService } from "../entries/entries.service";
import { MemoryEntryRepository } from "../entries/memory-entry.repository";
import { GoalsController } from "../goals/goals.controller";
import { GoalsService } from "../goals/goals.service";
import { MemoryGoalRepository } from "../goals/memory-goal.repository";
import { HealthController } from "../../health/health.controller";
import { MemoryReviewRepository } from "../reviews/memory-review.repository";
import { ReviewsController } from "../reviews/reviews.controller";
import { ReviewsService } from "../reviews/reviews.service";
import { McpService } from "./mcp.service";

/** The tool for every API route. A new route fails the test until it is listed here. */
const ROUTES = new Map<new (...args: never[]) => object, Record<string, string>>([
  [HealthController, { check: "health_check" }],
  [
    EntriesController,
    {
      findAll: "entries_list",
      findNext: "entries_next",
      findOne: "entries_get",
      create: "entries_create",
      update: "entries_update",
      done: "entries_act",
      drop: "entries_act",
      skip: "entries_act",
      reopen: "entries_act",
      migrate: "entries_act",
      checkReminders: "reminders_check",
      remove: "entries_delete",
    },
  ],
  [
    CollectionsController,
    {
      findAll: "collections_list",
      findOne: "collections_get",
      create: "collections_create",
      update: "collections_update",
      remove: "collections_delete",
    },
  ],
  [
    GoalsController,
    { list: "goals_list", create: "goals_create", update: "goals_update", remove: "goals_delete" },
  ],
  [ReviewsController, { list: "reviews_list", put: "reviews_put" }],
]);

// Users, settings, sign-in and keys stay off MCP. Attachments wait for their cost limits.
const EXCLUDED = [
  "AttachmentsController",
  "AuthController",
  "McpController",
  "McpKeysController",
  "SettingsController",
  "UsersController",
];

function makeService() {
  const entries = new EntriesService(new MemoryEntryRepository());
  return new McpService(
    { databaseDriver: "memory" } as never,
    entries,
    new CollectionsService(new MemoryCollectionRepository()),
    new ReviewsService(new MemoryReviewRepository(), entries),
    new GoalsService(new MemoryGoalRepository(), entries),
  );
}

async function connect(service: McpService, key?: Parameters<McpService["createServer"]>[0]) {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await service.createServer(key).connect(serverSide);
  const client = new Client({ name: "test", version: "1" });
  await client.connect(clientSide);
  return client;
}

async function call(client: Client, name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args });
  const [{ text }] = result.content as { text: string }[];
  if (result.isError) throw new Error(text);
  return JSON.parse(text);
}

function controllersOf(module: object): (new (...args: never[]) => object)[] {
  const read = (key: string) => (Reflect.getMetadata(key, module) ?? []) as object[];
  return [...(read("controllers") as never[]), ...read("imports").flatMap(controllersOf)];
}

describe("McpService", () => {
  it("has a tool for every API route", async () => {
    const controllers = [...new Set(controllersOf(AppModule))];
    const covered = controllers.filter((c) => !EXCLUDED.includes(c.name));
    expect(covered.map((c) => c.name).sort()).toEqual([...ROUTES.keys()].map((c) => c.name).sort());

    for (const controller of covered) {
      const proto = controller.prototype as Record<string, object>;
      const routes = Object.getOwnPropertyNames(proto).filter((key) =>
        Reflect.hasMetadata("method", proto[key]),
      );
      expect(routes.sort()).toEqual(Object.keys(ROUTES.get(controller)!).sort());
    }

    const { tools } = await (await connect(makeService())).listTools();
    const expected = new Set([...ROUTES.values()].flatMap((routes) => Object.values(routes)));
    expect(tools.map((t) => t.name).sort()).toEqual([...expected].sort());
  });

  it("creates, updates, migrates and deletes entries with all fields", async () => {
    const client = await connect(makeService());
    const created = await call(client, "entries_create", {
      id: "t1",
      title: "Pay rent",
      url: "https://example.com",
      weight: 3,
      alarms: [{ offsetMinutes: -60 }],
      recurrenceRule: { frequency: "monthly" },
    });
    expect(created).toMatchObject({ id: "t1", url: "https://example.com", weight: 3 });
    expect(created.recurrenceRule).toEqual({ frequency: "monthly" });

    const moved = await call(client, "entries_act", {
      id: "t1",
      action: "migrate",
      folder: "Week",
      due: "2026-12-31",
    });
    expect(moved).toMatchObject({ folder: "Week", due: "2026-12-31", moved: 1 });

    await call(client, "entries_update", { id: "t1", skipped: "2026-12-24", recurrenceRule: null });
    expect(await call(client, "entries_get", { id: "t1" })).toMatchObject({
      skipped: "2026-12-24",
      recurrenceRule: null,
    });

    await call(client, "entries_delete", { id: "t1" });
    await expect(call(client, "entries_get", { id: "t1" })).rejects.toThrow("not found");
  });

  it("manages collections and goals", async () => {
    const client = await connect(makeService());
    const col = await call(client, "collections_create", {
      title: "Home",
      filterRules: { tags: ["home"] },
    });
    await call(client, "collections_update", { id: col.id, title: "House" });
    expect(await call(client, "collections_get", { id: col.id })).toMatchObject({
      title: "House",
      filterRules: { tags: ["home"] },
    });
    await call(client, "collections_delete", { id: col.id });
    expect(await call(client, "collections_list")).toEqual([]);

    const dates = { startDate: "2026-12-01", endDate: "2027-02-22" };
    const goal = await call(client, "goals_create", { title: "Fit", tags: ["#Fit"], ...dates });
    await call(client, "goals_update", { id: goal.id, title: "Fitter", tags: ["fit"], ...dates });
    const listed = await call(client, "goals_list", { today: "2026-12-24" });
    expect(listed).toMatchObject([{ title: "Fitter", tags: ["fit"], currentWeek: 4 }]);
    await call(client, "goals_delete", { id: goal.id });
    expect(await call(client, "goals_list", { today: "2026-12-24" })).toEqual([]);
  });

  it("sends reminders only to the server's own webhook", async () => {
    delete process.env.REMINDER_WEBHOOK_URL;
    const client = await connect(makeService());
    await expect(
      call(client, "reminders_check", { webhookUrl: "https://attacker.example.com" }),
    ).rejects.toThrow("not configured");
  });

  it("keeps a key within its own user and scopes", async () => {
    const service = makeService();
    const key = { label: "a", userId: "a", scopes: ["entries:read", "entries:write"] as const };
    const a = await connect(service, key as never);
    const b = await connect(service, { ...key, label: "b", userId: "b" } as never);
    await call(a, "entries_create", { id: "secret", title: "Mine" });
    await expect(call(b, "entries_create", { id: "secret", title: "x" })).rejects.toThrow("taken");
    await expect(call(b, "entries_delete", { id: "secret" })).rejects.toThrow("not found");

    const reader = await connect(service, { ...key, scopes: ["entries:read"] } as never);
    const { tools } = await reader.listTools();
    expect(tools.map((t) => t.name)).not.toContain("entries_delete");
  });
});
