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

  it("keeps the miss in weeks that ended before a task was dropped", () => {
    const report = scoreGoal(
      goal,
      [task({ status: "dropped", due: "2026-01-09", dropped: "2026-01-20" })],
      "2026-01-27",
    );
    expect(report.weeks.map((w) => [w.planned, w.dropped])).toEqual([
      [1, 0],
      [1, 0],
      [0, 1],
      [0, 0],
    ]);
  });

  it("counts early work in its due week", () => {
    const early = task({ status: "done", due: "2026-01-20", completedAt: "2026-01-06T10:00:00Z" });
    const done = (today: string) => scoreGoal(goal, [early], today).weeks.map((w) => w.done);
    expect(done("2026-01-13")).toEqual([0, 0]);
    expect(done("2026-01-20")).toEqual([0, 0, 1]);
  });

  it("counts each skipped day of a habit, in its own week only", () => {
    const habit = { recurrenceRule: { frequency: "daily" } };
    const done = ["05", "06", "07", "08"].map((day) =>
      task({
        ...habit,
        status: "done",
        due: `2026-01-${day}`,
        completedAt: `2026-01-${day}T10:00:00Z`,
      }),
    );
    const open = task({ ...habit, id: "h", due: "2026-01-09" });
    const week = (today: string) =>
      scoreGoal(goal, [...done, open], today).weeks.map((w) => [w.done, w.planned]);
    expect(week("2026-01-09")).toEqual([[4, 5]]);
    expect(week("2026-01-13")).toEqual([
      [4, 7],
      [0, 2],
    ]);
  });

  it("counts a task dropped in the week it is due as a miss", () => {
    const report = scoreGoal(
      goal,
      [task({ status: "dropped", due: "2026-01-09", dropped: "2026-01-06" })],
      "2026-01-07",
    );
    expect(report.weeks.map((w) => [w.planned, w.done])).toEqual([[1, 0]]);
  });

  it("leaves work added after a week began out of that week", () => {
    const added = { createdAt: "2026-01-06T10:00:00Z", due: "2026-01-09" };
    const report = scoreGoal(
      goal,
      [
        task({ ...added, status: "done", completedAt: "2026-01-07T10:00:00Z" }),
        task({ ...added, id: "late" }),
      ],
      "2026-01-13",
    );
    expect(report.weeks.map((w) => [w.done, w.planned])).toEqual([
      [0, 0],
      [0, 1],
    ]);
  });

  it("ignores work due after the goal ends", () => {
    const after = { due: "2026-04-10" };
    const report = scoreGoal(
      goal,
      [
        task({ ...after, status: "done", completedAt: "2026-01-06T10:00:00Z" }),
        task({ ...after, status: "dropped", dropped: "2026-01-06" }),
      ],
      "2026-01-07",
    );
    expect(counts(report)).toEqual([{ week: 1, done: 0, planned: 0, migrated: 0, dropped: 0 }]);
  });

  it("keeps the miss when a date moves after its week started", () => {
    const planned = (movedAt: string) => {
      const moved = task({ due: "2026-01-20", pastDues: [{ due: "2026-01-09", movedAt }] });
      return scoreGoal(goal, [moved], "2026-01-21").weeks.map((w) => w.planned);
    };
    expect(planned("2026-01-04T10:00:00Z")).toEqual([0, 0, 1]);
    expect(planned("2026-01-06T10:00:00Z")).toEqual([1, 0, 1]);
  });

  it("keeps a moved habit day", () => {
    const habit = task({
      recurrenceRule: { frequency: "weekly" },
      due: "2026-01-16",
      pastDues: [{ due: "2026-01-09", movedAt: "2026-01-06T10:00:00Z" }],
    });
    const planned = scoreGoal(goal, [habit], "2026-01-17").weeks.map((w) => w.planned);
    expect(planned).toEqual([1, 1]);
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

  it("counts the weeks that hold work, upcoming ones included", () => {
    const planned = (tasks: EntryEntity[]) => scoreGoal(goal, tasks, "2026-01-07").weeksPlanned;
    expect(planned([task({ due: "2026-01-09" }), task({ due: "2026-01-20" })])).toBe(2);
    expect(planned([task({ due: "2026-01-09", recurrenceRule: { frequency: "weekly" } })])).toBe(
      12,
    );
    expect(planned([task({ status: "dropped", due: "2026-01-20" })])).toBe(0);
  });

  it("has no weeks before the start date", () => {
    expect(scoreGoal(goal, [], "2026-01-01").weeks).toEqual([]);
  });
});
