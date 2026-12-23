"use client";

import { useState, type FormEvent } from "react";
import { Badge, Button, PlusIcon } from "@super-os/ui";
import type { GtdTask } from "./staticTasks";

export function TaskNotesThread({
  parentId,
  notes,
  readOnly = false,
  onAddNote,
}: {
  parentId: string;
  notes: GtdTask[];
  readOnly?: boolean;
  onAddNote?: (parentId: string, text: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  if (notes.length === 0 && (readOnly || !onAddNote)) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !onAddNote) return;
    setSaving(true);
    try {
      await onAddNote(parentId, text);
      setDraft("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tasks-notes-thread">
      {notes.length > 0 ? (
        <ul className="tasks-notes-thread-list">
          {notes.map((n) => (
            <li key={n.id} className="tasks-notes-thread-item">
              <span className="tasks-notes-arrow" aria-hidden="true">
                ↳
              </span>
              <span>{n.title}</span>
              {n.owner ? <Badge tone="muted">@{n.owner}</Badge> : null}
              {n.createdAt ? (
                <span className="so-secondary">{n.createdAt.slice(0, 10)}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {!readOnly && onAddNote ? (
        <form className="tasks-notes-thread-form" onSubmit={(e) => void handleSubmit(e)}>
          <input
            type="text"
            className="tasks-inspector-input"
            placeholder="Add note or reply…"
            value={draft}
            disabled={saving}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Add note"
          />
          <Button
            type="submit"
            variant="soft"
            disabled={saving || !draft.trim()}
            aria-label="Save note"
          >
            <PlusIcon size={14} />
          </Button>
        </form>
      ) : null}
    </div>
  );
}
