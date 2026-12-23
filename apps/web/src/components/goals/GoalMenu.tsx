"use client";

import { useId, type ReactNode } from "react";
import { MoreIcon, PencilIcon, TrashIcon } from "@super-os/ui";

export function GoalMenu({
  title,
  onEdit,
  onDelete,
}: {
  title: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const id = useId();
  const item = (label: string, icon: ReactNode, action: () => void, extra = "") => (
    <button
      type="button"
      className={`goal-menu-item ${extra}`}
      popoverTarget={id}
      popoverTargetAction="hide"
      onClick={action}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <>
      <button
        type="button"
        className="goal-icon-button"
        popoverTarget={id}
        aria-label={`Actions for ${title}`}
      >
        <MoreIcon size={16} vertical />
      </button>
      <div id={id} popover="auto" className="goal-popover goal-menu">
        {item("Edit", <PencilIcon size={15} />, onEdit)}
        {item("Delete", <TrashIcon size={15} />, onDelete, "goal-menu-danger")}
      </div>
    </>
  );
}
