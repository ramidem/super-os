"use client";

import type { CollectionEntity } from "@super-os/contracts";
import { Button, PencilIcon, PlusIcon, TrashIcon } from "@super-os/ui";
import { filterEntriesByCollection } from "./collectionFilters";
import type { GtdTask } from "./staticTasks";

export function CollectionsBar({
  collections,
  tasks,
  selectedId,
  onSelect,
  onNew,
  onEdit,
  onDelete,
}: {
  collections: CollectionEntity[];
  tasks: GtdTask[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onNew: () => void;
  onEdit: (collection: CollectionEntity) => void;
  onDelete: (id: string) => void;
}) {
  const active = collections.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="tasks-collections-bar">
      <div className="tasks-filter-row" role="group" aria-label="Collections">
        <button
          type="button"
          className={`tasks-filter-chip${selectedId === null ? " tasks-filter-chip-active" : ""}`}
          onClick={() => onSelect(null)}
        >
          All collections
        </button>
        {collections.map((col) => {
          const count = filterEntriesByCollection(tasks, col).length;
          const isActive = col.id === selectedId;
          return (
            <button
              key={col.id}
              type="button"
              className={`tasks-filter-chip${isActive ? " tasks-filter-chip-active" : ""}`}
              onClick={() => onSelect(isActive ? null : col.id)}
            >
              {col.title} ({count})
            </button>
          );
        })}
        <Button type="button" variant="soft" onClick={onNew} aria-label="New collection">
          <PlusIcon size={14} />
          New collection
        </Button>
      </div>

      {active ? (
        <div className="tasks-collection-active-meta">
          <span className="so-secondary">
            {active.note || "Filtered by rules and pinned entries"}
          </span>
          <div className="tasks-collection-actions">
            <Button
              type="button"
              variant="soft"
              onClick={() => onEdit(active)}
              aria-label="Edit collection"
            >
              <PencilIcon size={13} />
              Edit
            </Button>
            <Button
              type="button"
              variant="soft"
              onClick={() => onDelete(active.id)}
              aria-label="Delete collection"
            >
              <TrashIcon size={13} />
              Delete
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
