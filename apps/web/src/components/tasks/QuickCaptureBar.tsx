"use client";

import { useState, type FormEvent } from "react";
import type { UserEntity } from "@super-os/contracts";
import { Button, PlusIcon } from "@super-os/ui";
import { MentionTextField } from "./MentionInput";

export function QuickCaptureBar({
  onCapture,
  users = [],
}: {
  onCapture: (raw: string) => void;
  users?: UserEntity[];
}) {
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onCapture(trimmed);
    setValue("");
  };

  return (
    <form className="tasks-capture" onSubmit={handleSubmit}>
      <MentionTextField
        className="so-input tasks-capture-input"
        value={value}
        onChange={setValue}
        users={users}
        placeholder="+ capture to inbox (#tag @owner !due, prefix o event or - note)"
        ariaLabel="Capture to inbox"
      />
      <Button type="submit" variant="accent" aria-label="Add to inbox" title="Add to inbox">
        <PlusIcon size={16} />
      </Button>
    </form>
  );
}
