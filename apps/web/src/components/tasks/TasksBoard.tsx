"use client";

import { useMemo, useState } from "react";
import type { CollectionEntity, CreateCollectionInput } from "@super-os/contracts";
import { Button, EmptyState, PlusIcon, Skeleton, SparklesIcon } from "@super-os/ui";
import type { GtdTask } from "./staticTasks";
import { AppShellHeader } from "../layout/AppShellHeader";
import { useSettings } from "../settings/SettingsProvider";
import { AddTaskSheet } from "./AddTaskSheet";
import { filterEntriesByCollection } from "./collectionFilters";
import { CollectionsBar } from "./CollectionsBar";
import { CollectionSheet } from "./CollectionSheet";
import { ContextFilterBar } from "./ContextFilterBar";
import { GtdTabsBar } from "./GtdTabsBar";
import { GtdTaskRow } from "./GtdTaskRow";
import { GTD_EMPTY_COPY, extractContextTags, filterGtdTasks } from "./gtdFilters";
import { TasksLegend } from "./TasksLegend";
import { useCollections } from "./useCollections";
import { usePersistedGtdTab } from "./useTabNavigation";
import { useTaskBoardActions } from "./useTaskBoardActions";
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
  const { collections, createCollection, updateCollection, deleteCollection } =
    useCollections(apiBase);
  const { users } = useUsers(apiBase);

  const { tab, setTab } = usePersistedGtdTab(true);
  const [contextFilter, setContextFilter] = useState<string>("all");
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [collectionSheetOpen, setCollectionSheetOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<CollectionEntity | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<GtdTask | null>(null);

  const activeCollection = useMemo(
    () =>
      tab === "collections" && selectedCollectionId
        ? (collections.find((c) => c.id === selectedCollectionId) ?? null)
        : null,
    [tab, selectedCollectionId, collections],
  );
  const contextTags = useMemo(() => extractContextTags(tasks), [tasks]);
  const visibleTasks = useMemo(() => {
    if (activeCollection) {
      return filterEntriesByCollection(tasks, activeCollection);
    }
    return filterGtdTasks(tasks, tab, contextFilter);
  }, [tasks, tab, contextFilter, activeCollection]);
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
      <AppShellHeader
        currentId="tasks"
        statusPill={`${visibleTasks.length} ${tab}`}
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

      <GtdTabsBar value={tab} tasks={tasks} onChange={setTab} />

      {tab === "collections" ? (
        <CollectionsBar
          collections={collections}
          tasks={tasks}
          selectedId={selectedCollectionId}
          onSelect={setSelectedCollectionId}
          onNew={() => {
            setEditingCollection(null);
            setCollectionSheetOpen(true);
          }}
          onEdit={(col) => {
            setEditingCollection(col);
            setCollectionSheetOpen(true);
          }}
          onDelete={(id) => {
            if (selectedCollectionId === id) setSelectedCollectionId(null);
            void deleteCollection(id);
          }}
        />
      ) : null}

      <ContextFilterBar tags={contextTags} value={contextFilter} onChange={setContextFilter} />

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
            <GtdTaskRow
              key={task.id}
              task={task}
              apiBase={apiBase}
              subtasks={subtasksByParent.get(task.id) ?? []}
              onDone={onDone}
              onMigrate={onMigrate}
              onSchedule={onSchedule}
              onDrop={onDrop}
              onReopen={onReopen}
              onUpdate={onUpdate}
              onEdit={setEditingTask}
            />
          ))}
        </div>
      )}

      <TasksLegend />

      <AddTaskSheet open={addOpen} users={users} onClose={() => setAddOpen(false)} onAdd={onAdd} />
      <AddTaskSheet
        open={Boolean(editingTask)}
        task={editingTask}
        apiBase={apiBase}
        users={users}
        onClose={() => setEditingTask(null)}
        onAdd={onAdd}
        onSave={onUpdate}
      />
      <CollectionSheet
        open={collectionSheetOpen}
        collection={editingCollection}
        tasks={tasks}
        onClose={() => setCollectionSheetOpen(false)}
        onSave={async (input: CreateCollectionInput, existingId?: string) => {
          if (existingId) {
            await updateCollection({ id: existingId, input });
          } else {
            const created = await createCollection(input);
            setSelectedCollectionId(created.id);
          }
        }}
      />
    </main>
  );
}
