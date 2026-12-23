"use client";

import type { CollectionEntity } from "@super-os/contracts";
import { Button, ChevronIcon, PencilIcon, TrashIcon } from "@super-os/ui";
import { GtdTaskRow } from "./GtdTaskRow";
import type { GtdTask } from "./staticTasks";
import type { useCollectionsView } from "./useCollectionsView";

export function CollectionGroup({
  collection,
  entries,
  view,
}: {
  collection: CollectionEntity;
  entries: GtdTask[];
  view: ReturnType<typeof useCollectionsView>;
}) {
  const isOpen = view.activeId === collection.id;

  return (
    <section className="tasks-collection-group">
      <div className="tasks-collection-group-header">
        <button
          type="button"
          className="tasks-collection-group-toggle"
          onClick={() => view.toggleGroup(collection.id)}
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
              onClick={() => view.openEditCollection(collection)}
              aria-label={`Edit ${collection.title}`}
              title="Edit collection"
            >
              <PencilIcon size={13} />
            </Button>
            <Button
              type="button"
              variant="soft"
              onClick={() => void view.handleDeleteCollection(collection.id)}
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
            <p className="so-secondary tasks-collection-group-empty">No matching entries.</p>
          ) : (
            <div className="tasks-stack">
              {entries.map((task) => (
                <GtdTaskRow
                  key={task.id}
                  task={task}
                  subtasks={view.subtasksByParent.get(task.id) ?? []}
                  onDone={view.onDone}
                  onMigrate={view.onMigrate}
                  onSchedule={view.onSchedule}
                  onDrop={view.onDrop}
                  onReopen={view.onReopen}
                  onUpdate={view.onUpdate}
                  onEdit={view.setEditingTask}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
