"use client";

import { Button, EmptyState, PlusIcon, Skeleton, SparklesIcon } from "@super-os/ui";
import { AppShellHeader } from "../layout/AppShellHeader";
import { AddTaskSheet } from "./AddTaskSheet";
import { CollectionGroup } from "./CollectionGroup";
import { CollectionSheet } from "./CollectionSheet";
import { useCollectionsView } from "./useCollectionsView";

export function CollectionsView() {
  const view = useCollectionsView();
  const {
    apiBase,
    tasks,
    loading,
    onAdd,
    onUpdate,
    collections,
    users,
    sheetOpen,
    setSheetOpen,
    editingCollection,
    editingTask,
    setEditingTask,
    openNewCollection,
    handleSaveCollection,
    subtasksByParent,
  } = view;

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="collections"
        statusPill={`${collections.length} collections`}
        trailing={
          <Button
            variant="accent"
            onClick={openNewCollection}
            aria-label="New collection"
            title="New collection"
          >
            <PlusIcon size={15} />
            Collection
          </Button>
        }
      />

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={64} />
          <Skeleton height={64} />
        </div>
      ) : collections.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title="No collections yet"
          description="Create a collection to group entries by filter rules or pinned items."
        />
      ) : (
        <div className="tasks-collection-groups">
          {view.entriesByCollection.map(({ collection, entries }) => (
            <CollectionGroup
              key={collection.id}
              collection={collection}
              entries={entries}
              view={view}
            />
          ))}
        </div>
      )}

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

      <CollectionSheet
        open={sheetOpen}
        collection={editingCollection}
        tasks={tasks}
        onClose={() => setSheetOpen(false)}
        onSave={handleSaveCollection}
      />
    </main>
  );
}
