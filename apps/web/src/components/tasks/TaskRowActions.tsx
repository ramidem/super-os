"use client";

import { useRef, useState } from "react";
import { Button, ChevronIcon, CloseIcon, Sheet } from "@super-os/ui";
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
  onSchedule?: (id: string, due: string) => void;
  onDrop?: (id: string) => void;
  onReopen?: (id: string) => void;
}) {
  const dateRef = useRef<HTMLInputElement>(null);
  const [confirmMigrate, setConfirmMigrate] = useState(false);

  return (
    <div className="tasks-gtd-actions">
      {isOpen ? (
        <>
          <Button
            variant="soft"
            className="tasks-icon-circle-btn tasks-btn-migrate"
            onClick={() => setConfirmMigrate(true)}
            title="Migrate forward"
            aria-label="Migrate forward"
          >
            <ChevronIcon size={16} />
          </Button>
          <span className="tasks-schedule-picker">
            <Button
              variant="soft"
              className="tasks-icon-circle-btn tasks-btn-schedule"
              onClick={() => dateRef.current?.showPicker()}
              title="Schedule"
              aria-label="Schedule"
            >
              <CalendarIcon size={16} />
            </Button>
            <input
              ref={dateRef}
              type="date"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                if (e.target.value) onSchedule?.(taskId, e.target.value);
                e.target.value = "";
              }}
            />
          </span>
          <Button
            variant="soft"
            className="tasks-icon-circle-btn tasks-btn-drop"
            onClick={() => onDrop?.(taskId)}
            title="Drop"
            aria-label="Drop"
          >
            <CloseIcon size={16} />
          </Button>
          <Sheet
            open={confirmMigrate}
            onClose={() => setConfirmMigrate(false)}
            title="Migrate this task?"
            hideClose
          >
            <p className="so-secondary">
              It moves forward and counts as moved. Inbox tasks go to Next.
            </p>
            <div className="tasks-sheet-actions">
              <Button variant="soft" onClick={() => setConfirmMigrate(false)}>
                Cancel
              </Button>
              <Button
                variant="accent"
                onClick={() => {
                  setConfirmMigrate(false);
                  onMigrate?.(taskId);
                }}
              >
                Migrate
              </Button>
            </div>
          </Sheet>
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
