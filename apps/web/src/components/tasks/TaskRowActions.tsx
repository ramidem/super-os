"use client";

import { Button, ChevronIcon, CloseIcon } from "@super-os/ui";
import { CalendarIcon, ReopenIcon } from "./TaskIcons";

export function TaskRowActions({
  taskId,
  isOpen,
  onMigrate,
  onSchedule,
  onDrop,
  onReopen,
}: {
  taskId: string;
  isOpen: boolean;
  onMigrate?: (id: string) => void;
  onSchedule?: (id: string) => void;
  onDrop?: (id: string) => void;
  onReopen?: (id: string) => void;
}) {
  return (
    <div className="tasks-gtd-actions">
      {isOpen ? (
        <>
          <Button
            variant="soft"
            className="tasks-icon-circle-btn tasks-btn-migrate"
            onClick={() => onMigrate?.(taskId)}
            title="Migrate forward"
            aria-label="Migrate forward"
          >
            <ChevronIcon size={16} />
          </Button>
          <Button
            variant="soft"
            className="tasks-icon-circle-btn tasks-btn-schedule"
            onClick={() => onSchedule?.(taskId)}
            title="Schedule"
            aria-label="Schedule"
          >
            <CalendarIcon size={16} />
          </Button>
          <Button
            variant="soft"
            className="tasks-icon-circle-btn tasks-btn-drop"
            onClick={() => onDrop?.(taskId)}
            title="Drop"
            aria-label="Drop"
          >
            <CloseIcon size={16} />
          </Button>
        </>
      ) : (
        <Button
          variant="soft"
          onClick={() => onReopen?.(taskId)}
          title="Reopen"
          aria-label="Reopen"
        >
          <ReopenIcon size={15} />
        </Button>
      )}
    </div>
  );
}
