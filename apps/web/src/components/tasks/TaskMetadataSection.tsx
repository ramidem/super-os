import type { GtdTask } from "./staticTasks";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export function TaskMetadataSection({ task, notes }: { task: GtdTask; notes: GtdTask[] }) {
  const isTask = task.type === "task";
  const rows: [string, string | null | undefined][] = [
    ["Created", task.createdAt && formatDate(task.createdAt)],
    ["Updated", task.updatedAt && formatDate(task.updatedAt)],
    ["Source", task.source],
    ["Migrated from", isTask ? task.migratedFrom : null],
    ["Moved", isTask && task.moved ? `×${task.moved}` : null],
    ...notes.map((note): [string, string] => ["Note", note.title]),
  ];

  return (
    <div className="tasks-inspector-section">
      <span className="tasks-inspector-heading">Metadata</span>
      <dl className="tasks-inspector-card tasks-metadata">
        {rows.map(([label, value], index) =>
          value ? (
            <div key={index} className="tasks-inspector-row">
              <dt className="tasks-inspector-label">{label}</dt>
              <dd>
                {/^https?:\/\//i.test(value) ? (
                  <a href={value} target="_blank" rel="noreferrer" className="tasks-gtd-link">
                    {value}
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          ) : null,
        )}
      </dl>
    </div>
  );
}
