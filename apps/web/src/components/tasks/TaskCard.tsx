"use client";

import type { EntryAction, TaskEntry } from "@super-os/contracts";
import { Badge, Button, Card, type BadgeTone } from "@super-os/ui";

export function TaskCard({
  task,
  archiveMeta,
  onAct,
}: {
  task: TaskEntry;
  archiveMeta: { label: string; tone: BadgeTone } | null;
  onAct: (id: string, action: EntryAction) => void;
}) {
  const meta = [
    task.startDate ? `Start ${task.startDate}` : null,
    task.due ? `Due ${task.due}` : null,
    task.recurrenceRule ? `Repeats ${task.recurrenceRule.frequency}` : null,
    task.owner,
  ].filter(Boolean);

  return (
    <Card>
      <div className="tasks-row-top">
        <strong>{task.title}</strong>
        <div className="tasks-row-badges">
          {archiveMeta ? <Badge tone={archiveMeta.tone}>{archiveMeta.label}</Badge> : null}
          {task.flagged ? <Badge tone="accent">Flagged</Badge> : null}
          {task.tags?.map((tag) => (
            <Badge key={tag} tone="muted">
              #{tag}
            </Badge>
          ))}
          <Badge tone={task.priority === "P0" ? "move" : "muted"}>{task.priority}</Badge>
        </div>
      </div>
      {meta.length > 0 || task.url ? (
        <div
          className="so-secondary"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            fontSize: "0.82rem",
            marginTop: "0.25rem",
          }}
        >
          {meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
          {task.url ? (
            <a
              href={task.url}
              target="_blank"
              rel="noreferrer"
              style={{ color: "inherit", textDecoration: "underline" }}
            >
              Link
            </a>
          ) : null}
        </div>
      ) : null}
      <div className="tasks-row-actions">
        {task.status === "open" ? (
          <>
            <Button variant="soft" onClick={() => onAct(task.id, "done")}>
              Done
            </Button>
            <Button variant="soft" onClick={() => onAct(task.id, "skip")}>
              Skip
            </Button>
            <Button variant="danger" onClick={() => onAct(task.id, "drop")}>
              Drop
            </Button>
          </>
        ) : (
          <Button variant="soft" onClick={() => onAct(task.id, "reopen")}>
            Reopen
          </Button>
        )}
      </div>
    </Card>
  );
}
