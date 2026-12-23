"use client";

import type { UserEntity } from "@super-os/contracts";
import { useMentionPicker } from "./useMentionPicker";

export function MentionTextField({
  value,
  onChange,
  users,
  multiline = false,
  className,
  placeholder,
  required,
  maxLength,
  autoFocus,
  rows = 2,
  ariaLabel,
}: {
  value: string;
  onChange: (next: string) => void;
  users: UserEntity[];
  multiline?: boolean;
  className?: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  autoFocus?: boolean;
  rows?: number;
  ariaLabel?: string;
}) {
  const {
    inputRef,
    isOpen,
    candidates,
    activeIndex,
    applyMention,
    handleKeyDown,
    handleChange,
    handleClick,
  } = useMentionPicker({ value, onChange, users });

  const commonProps = {
    value,
    className,
    placeholder,
    required,
    maxLength,
    autoFocus,
    "aria-label": ariaLabel,
    "aria-autocomplete": "list" as const,
    "aria-expanded": isOpen,
    onChange: handleChange,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
  };

  return (
    <div className="tasks-mention-wrap">
      {multiline ? (
        <textarea
          {...commonProps}
          ref={(el) => {
            inputRef.current = el;
          }}
          rows={rows}
        />
      ) : (
        <input
          type="text"
          {...commonProps}
          ref={(el) => {
            inputRef.current = el;
          }}
        />
      )}

      {isOpen ? (
        <ul className="tasks-mention-menu" role="listbox" aria-label="Mention user">
          {candidates.map((user, idx) => (
            <li
              key={user.id}
              role="option"
              aria-selected={idx === activeIndex}
              className={`tasks-mention-option${idx === activeIndex ? " tasks-mention-option-active" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                applyMention(user);
              }}
            >
              <strong>@{user.username}</strong>
              <span className="so-secondary">{user.name}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
