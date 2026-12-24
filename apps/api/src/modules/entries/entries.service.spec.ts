import { BadRequestException, NotFoundException } from "@nestjs/common";
import { EntriesService } from "./entries.service";
import { MemoryEntryRepository } from "./memory-entry.repository";

describe("EntriesService", () => {
  it("creates task, note, and event entries scoped by userId", async () => {
    const service = new EntriesService(new MemoryEntryRepository());
    const task = await service.create({ title: "Ship schema", priority: "P1" });
    const note = await service.create({
      type: "note",
      title: "Meeting notes",
      parentId: task.id,
    });
    const event = await service.create({
      type: "event",
      title: "Sync",
      startDate: "2026-12-24T10:00:00Z",
      allDay: false,
      location: "Zoom",
    });

    expect(task.type).toBe("task");
    expect(note.type).toBe("note");
    expect(note.parentId).toBe(task.id);
    expect(event.type).toBe("event");

    const all = await service.findAll("owner");
    expect(all).toHaveLength(3);
    expect(await service.findAll("other-user")).toHaveLength(0);
  });

  it("limits new task titles but lets longer legacy titles shrink", async () => {
    const repo = new MemoryEntryRepository();
    const service = new EntriesService(repo);
    const long = "x".repeat(161);
    const legacy = await repo.create({ userId: "owner", type: "task", title: long });

    await expect(service.create({ title: long })).rejects.toThrow(BadRequestException);
    await expect(service.create({ type: "note", title: long })).resolves.toBeTruthy();
    await expect(service.update(legacy.id, { title: long + "x" })).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.update(legacy.id, { title: long.slice(1) })).resolves.toBeTruthy();
  });

  it("rejects nesting an event under a parent and cross-user parentId", async () => {
    const service = new EntriesService(new MemoryEntryRepository());
    const parent = await service.create({ title: "Root" }, "user-a");

    await expect(
      service.create({ type: "event", title: "Child event", parentId: parent.id }, "user-a"),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create({ type: "note", title: "Cross user", parentId: parent.id }, "user-b"),
    ).rejects.toThrow(NotFoundException);
  });

  it("handles task lifecycle actions and migration", async () => {
    const service = new EntriesService(new MemoryEntryRepository());
    const task = await service.create({ title: "Triage" });

    const migrated = await service.act(task.id, "migrate");
    expect(migrated.type).toBe("task");
    if (migrated.type === "task") {
      expect(migrated.folder).toBe("Next");
      expect(migrated.moved).toBe(1);
    }

    const done = await service.act(task.id, "done");
    if (done.type === "task") {
      expect(done.status).toBe("done");
      expect(done.completedAt).toBeTruthy();
    }
  });

  it("remembers the dates an open task was moved off", async () => {
    const service = new EntriesService(new MemoryEntryRepository());
    const task = await service.create({ title: "Call", due: "2026-01-09" });
    await service.update(task.id, { title: "Call Ana", due: "2026-01-09" });
    const moved = await service.update(task.id, { due: "2026-01-20" });
    expect(moved).toMatchObject({ pastDues: [{ due: "2026-01-09" }] });
  });
});
