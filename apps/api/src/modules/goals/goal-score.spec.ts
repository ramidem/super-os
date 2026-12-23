import type { EntryEntity, GoalEntity } from "@super-os/contracts";
import { scoreGoal } from "./goal-score";

const goal: GoalEntity = {
  id: "g1",
  userId: "owner",
  title: "Land 2 clients",
  tags: ["clients"],
  startDate: "2026-01-05",
  endDate: "2026-03-29",
  createdAt: "2026-01-05T00:00:00Z",
  updatedAt: "2026-01-05T00:00:00Z",
};

const task = (patch: Record<string, unknown>) =>
  ({
    type: "task",
    status: "open",
    tags: ["clients"],
    createdAt: "2026-01-05T00:00:00Z",
    ...patch,
  }) as unknown as EntryEntity;

const counts = ({ weeks }: ReturnType<typeof scoreGoal>) =>
  weeks.map(({ week, done, planned, migrated, dropped }) => ({
    week,
    done,
    planned,
    migrated,
    dropped,
  }));

describe("scoreGoal", () => {
  it("counts finished work against what was still due", () => {
    const report = scoreGoal(
      goal,
      [
        task({ status: "done", completedAt: "2026-01-06T10:00:00Z" }),
        task({ due: "2026-01-09" }),
        task({ due: "2026-02-20" }),
        task({ status: "dropped", due: "2026-01-09" }),
        task({ due: "2026-01-09", tags: ["other"] }),
      ],
      "2026-01-13",
    );
    expect(report.totalWeeks).toBe(12);
    expect(counts(report)).toEqual([
      { week: 1, done: 1, planned: 2, migrated: 0, dropped: 0 },
      { week: 2, done: 0, planned: 1, migrated: 0, dropped: 0 },
    ]);
  });

  it("separates migrated and dropped work", () => {
    const report = scoreGoal(
      goal,
      [
        task({ moved: 1, migratedFrom: "2026-01-09", due: "2026-02-20" }),
        task({ moved: 1, migratedFrom: "Inbox", due: "2026-01-09" }),
        task({ status: "dropped", dropped: "2026-01-08" }),
      ],
      "2026-01-09",
    );
    expect(counts(report)).toEqual([{ week: 1, done: 0, planned: 2, migrated: 2, dropped: 1 }]);
  });

  it("uses the viewer's local day for completion", () => {
    const report = scoreGoal(
      goal,
      [task({ status: "done", completedAt: "2026-01-11T17:00:00Z" })],
      "2026-01-13",
      -480,
    );
    expect(report.weeks.map((w) => w.done)).toEqual([0, 1]);
  });

  it("counts a task once when it matches any of several tags", () => {
    const report = scoreGoal(
      { ...goal, tags: ["clients", "sales"] },
      [
        task({ due: "2026-01-09", tags: ["sales"] }),
        task({ due: "2026-01-09", tags: ["clients", "sales"] }),
      ],
      "2026-01-09",
    );
    expect(report.weeks.map((w) => w.planned)).toEqual([2]);
  });

  it("lists the tasks behind each week", () => {
    const report = scoreGoal(
      goal,
      [
        task({ id: "a", title: "Call", status: "done", completedAt: "2026-01-06T10:00:00Z" }),
        task({ id: "b", title: "Email", due: "2026-01-09" }),
      ],
      "2026-01-09",
    );
    expect(report.weeks[0].tasks).toEqual([
      { id: "a", state: "done" },
      { id: "b", state: "open" },
    ]);
  });

  it("plans an open task only once it is due", () => {
    const report = scoreGoal(
      goal,
      [task({ due: "2026-01-09" }), task({ id: "u" }), task({ status: "done" })],
      "2026-01-08",
    );
    expect(report.weeks[0].planned).toBe(0);
    expect(report).toMatchObject({ dueLater: 1, undated: ["u"] });
  });

  it("has no weeks before the start date", () => {
    expect(scoreGoal(goal, [], "2026-01-01").weeks).toEqual([]);
  });
});
