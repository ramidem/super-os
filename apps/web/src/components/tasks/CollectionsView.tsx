"use client";

import {
  Button,
  ChevronIcon,
  EmptyState,
  PencilIcon,
  PlusIcon,
  Skeleton,
  SparklesIcon,
  TrashIcon,
} from "@super-os/ui";
import { AppShellHeader } from "../layout/AppShellHeader";
import { AddTaskSheet } from "./AddTaskSheet";
import { CollectionSheet } from "./CollectionSheet";
import { GtdTaskRow } from "./GtdTaskRow";
import { useCollectionsView } from "./useCollectionsView";

export function CollectionsView() {
  const {
    apiBase,
    tasks,
    loading,
    onAdd,
    onDone,
    onMigrate,
    onSchedule,
    onDrop,
    onReopen,
    onUpdate,
    onAddNote,
    collections,
    users,
    activeId,
    sheetOpen,
    setSheetOpen,
    editingCollection,
    editingTask,
    setEditingTask,
    toggleGroup,
    openNewCollection,
    openEditCollection,
    handleDeleteCollection,
    handleSaveCollection,
    entriesByCollection,
    subtasksByParent,
  } = useCollectionsView();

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
          {entriesByCollection.map(({ collection, entries }) => {
            const isOpen = activeId === collection.id;
            return (
              <section key={collection.id} className="tasks-collection-group">
                <div className="tasks-collection-group-header">
                  <button
                    type="button"
                    className="tasks-collection-group-toggle"
                    onClick={() => toggleGroup(collection.id)}
                    aria-expanded={isOpen}
                  >
                    <span className={`tasks-review-chevron${isOpen ? " is-open" : ""}`}>
                      <ChevronIcon size={15} />
                    </span>
                    <span className="tasks-collection-group-title">{collection.title}</span>
                    <span className="tasks-collection-group-count">{entries.length}</span>
                  </button>
                  {isOpen ? (
                    <div className="tasks-collection-actions">
                      <Button
                        type="button"
                        variant="soft"
                        onClick={() => openEditCollection(collection)}
                        aria-label={`Edit ${collection.title}`}
                        title="Edit collection"
                      >
                        <PencilIcon size={13} />
                      </Button>
                      <Button
                        type="button"
                        variant="soft"
                        onClick={() => void handleDeleteCollection(collection.id)}
                        aria-label={`Delete ${collection.title}`}
                        title="Delete collection"
                      >
                        <TrashIcon size={13} />
                      </Button>
                    </div>
                  ) : null}
                </div>

                {isOpen ? (
                  <div className="tasks-collection-group-body">
                    {collection.note ? (
                      <p className="so-secondary tasks-collection-group-note">{collection.note}</p>
                    ) : null}
                    {entries.length === 0 ? (
                      <p className="so-secondary tasks-collection-group-empty">
                        No matching entries.
                      </p>
                    ) : (
                      <div className="tasks-stack">
                        {entries.map((task) => (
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
                            onAddNote={onAddNote}
                            onEdit={setEditingTask}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </section>
            );
          })}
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
        onAddNote={onAddNote}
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
