"use client";

import { useState } from "react";

export function TaskRowTitle({
  title,
  isOpen,
  maxLength,
  onEditStart,
  onRename,
}: {
  title: string;
  isOpen: boolean;
  maxLength?: number;
  onEditStart: () => void;
  onRename?: (title: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    const next = draft?.trim();
    setDraft(null);
    if (next && next !== title) onRename?.(next);
  };

  if (draft !== null) {
    return (
      <textarea
        className="tasks-inline-input"
        rows={1}
        maxLength={maxLength}
        value={draft}
        autoFocus
        aria-label="Edit task title"
        onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
        onChange={(e) => setDraft(e.target.value.replace(/[\r\n]+/g, " "))}
        onBlur={commit}
        onKeyDown={(e) => {
          // Safari reports the IME-confirming Enter as keyCode 229, not as composing.
          if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            e.preventDefault();
            commit();
          } else if (e.key === "Escape") {
            setDraft(null);
          }
        }}
      />
    );
  }

  if (!onRename) {
    return <span className={!isOpen ? "tasks-done-title" : undefined}>{title}</span>;
  }

  return (
    <button
      type="button"
      className="tasks-title-edit-btn"
      onClick={() => {
        onEditStart();
        setDraft(title);
      }}
      title="Click to edit title"
    >
      {title}
    </button>
  );
}
