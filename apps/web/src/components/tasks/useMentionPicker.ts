"use client";

import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import type { UserEntity } from "@super-os/contracts";

interface MentionMatch {
  start: number;
  end: number;
  query: string;
}

function findMentionAtCaret(value: string, caret: number): MentionMatch | null {
  const before = value.slice(0, caret);
  const match = /(^|\s)@([a-z0-9._-]*)$/i.exec(before);
  if (!match) return null;
  const query = match[2];
  const start = caret - query.length - 1;
  return { start, end: caret, query };
}

export function useMentionPicker({
  value,
  onChange,
  users,
}: {
  value: string;
  onChange: (next: string) => void;
  users: UserEntity[];
}) {
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [caret, setCaret] = useState<number>(value.length);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  const mention = useMemo(
    () => (dismissed ? null : findMentionAtCaret(value, caret)),
    [dismissed, value, caret],
  );

  const candidates = useMemo(() => {
    if (!mention) return [];
    const q = mention.query.toLowerCase();
    return users
      .filter((u) => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [mention, users]);

  const applyMention = (user: UserEntity) => {
    if (!mention) return;
    const before = value.slice(0, mention.start);
    const after = value.slice(mention.end);
    const inserted = `@${user.username} `;
    const next = `${before}${inserted}${after}`;
    const nextCaret = before.length + inserted.length;
    onChange(next);
    setCaret(nextCaret);
    setActiveIndex(0);
    setDismissed(true);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!mention || candidates.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % candidates.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + candidates.length) % candidates.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      applyMention(candidates[activeIndex] ?? candidates[0]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDismissed(true);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDismissed(false);
    setActiveIndex(0);
    setCaret(e.target.selectionStart ?? e.target.value.length);
    onChange(e.target.value);
  };

  const handleClick = (e: MouseEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    setCaret(el.selectionStart ?? el.value.length);
  };

  return {
    inputRef,
    isOpen: Boolean(mention && candidates.length > 0),
    candidates,
    activeIndex,
    applyMention,
    handleKeyDown,
    handleChange,
    handleClick,
  };
}
