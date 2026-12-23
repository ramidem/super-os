"use client";

import { EmptyState, Sheet, SparklesIcon } from "@super-os/ui";
import { GtdTaskRow } from "./GtdTaskRow";
import type { GtdTask } from "./staticTasks";

export function ReviewTriageSheet({
  open,
  title,
  tasks,
  onClose,
  onDone,
  onMigrate,
  onSchedule,
  onDrop,
  onReopen,
}: {
  open: boolean;
  title: string;
  tasks: GtdTask[];
  onClose: () => void;
  onDone: (id: string) => void;
  onMigrate: (id: string) => void;
  onSchedule: (id: string, due: string) => void;
  onDrop: (id: string) => void;
  onReopen: (id: string) => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {tasks.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={22} />}
          title="All clear"
          description="Nothing left to triage in this step."
        />
      ) : (
        <div className="tasks-flat-list">
          {tasks.map((task) => (
            <GtdTaskRow
              key={task.id}
              task={task}
              flat
              onDone={onDone}
              onMigrate={onMigrate}
              onSchedule={onSchedule}
              onDrop={onDrop}
              onReopen={onReopen}
            />
          ))}
        </div>
      )}
    </Sheet>
  );
}
