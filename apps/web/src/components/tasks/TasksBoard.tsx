"use client";

import { useMemo, useState } from "react";
import { Button, EmptyState, PlusIcon, Reveal, Skeleton, SparklesIcon } from "@super-os/ui";
import type { GtdTask } from "./staticTasks";
import { AppShellHeader } from "../layout/AppShellHeader";
import { useSettings } from "../settings/SettingsProvider";
import { AddTaskSheet } from "./AddTaskSheet";
import { ContextFilterBar } from "./ContextFilterBar";
import { GtdTabsBar } from "./GtdTabsBar";
import { GtdTaskRow } from "./GtdTaskRow";
import { GTD_EMPTY_COPY, extractContextTags, filterGtdTasks } from "./gtdFilters";
import { TasksLegend } from "./TasksLegend";
import { usePersistedGtdTab } from "./useTabNavigation";
import { useTaskBoardActions } from "./useTaskBoardActions";
import { useTriageFilter } from "./useTriageFilter";
import { useUndoShortcut } from "./useTaskUndo";
import { useUsers } from "./useUsers";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function TasksBoard() {
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const { tasks, loading, onAdd, onDone, onMigrate, onSchedule, onDrop, onReopen, onUpdate } =
    useTaskBoardActions(apiBase);
  const { users } = useUsers(apiBase);
  useUndoShortcut();

  const { tab, setTab } = usePersistedGtdTab(true);
  const [contextFilters, setContextFilters] = useState<string[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<GtdTask | null>(null);

  const contextTags = useMemo(() => extractContextTags(tasks), [tasks]);
  const tabTasks = useMemo(
    () => filterGtdTasks(tasks, tab, contextFilters),
    [tasks, tab, contextFilters],
  );
  const triage = useTriageFilter(tasks);
  const visibleTasks = triage?.tasks ?? tabTasks;
  const subtasksByParent = useMemo(() => {
    const map = new Map<string, typeof tasks>();
    for (const t of tasks) {
      if (!t.parentId) continue;
      const list = map.get(t.parentId) ?? [];
      list.push(t);
      map.set(t.parentId, list);
    }
    return map;
  }, [tasks]);
  const emptyCopy = GTD_EMPTY_COPY[tab];

  return (
    <main className="so-main">
      <Reveal>
        <AppShellHeader
          currentId="tasks"
          statusPill={`${visibleTasks.length} ${triage?.label.toLowerCase() ?? tab}`}
          trailing={
            <Button
              variant="accent"
              onClick={() => setAddOpen(true)}
              aria-label="Add task"
              title="Add task"
            >
              <PlusIcon size={15} />
              Add
            </Button>
          }
        />
      </Reveal>

      <Reveal>
        <div className="tasks-toolbar">
          <GtdTabsBar value={tab} tasks={tasks} onChange={setTab} />
          {triage ? (
            <Button variant="soft" onClick={() => setTab(tab)} aria-label="Clear filter">
              {triage.label} ✕
            </Button>
          ) : (
            <ContextFilterBar
              tags={contextTags}
              value={contextFilters}
              onChange={setContextFilters}
            />
          )}
        </div>
      </Reveal>

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={64} />
          <Skeleton height={64} />
        </div>
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title={emptyCopy.title}
          description={emptyCopy.description}
        />
      ) : (
        <div className="tasks-stack">
          {visibleTasks.map((task) => (
            <Reveal key={task.id}>
              <GtdTaskRow
                task={task}
                subtasks={subtasksByParent.get(task.id) ?? []}
                onDone={onDone}
                onMigrate={onMigrate}
                onSchedule={onSchedule}
                onDrop={onDrop}
                onReopen={onReopen}
                onUpdate={onUpdate}
                onEdit={setEditingTask}
              />
            </Reveal>
          ))}
        </div>
      )}

      <Reveal>
        <TasksLegend />
      </Reveal>

      <AddTaskSheet open={addOpen} users={users} onClose={() => setAddOpen(false)} onAdd={onAdd} />
      <AddTaskSheet
        open={Boolean(editingTask)}
        task={editingTask}
        apiBase={apiBase}
        users={users}
        childNotes={
          editingTask
            ? (subtasksByParent.get(editingTask.id) ?? []).filter((s) => s.type === "note")
            : []
        }
        onClose={() => setEditingTask(null)}
        onAdd={onAdd}
        onSave={onUpdate}
      />
    </main>
  );
}
