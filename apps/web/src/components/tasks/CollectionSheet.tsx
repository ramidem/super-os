"use client";

import type { CollectionEntity, CreateCollectionInput } from "@super-os/contracts";
import { Alert, Button, Sheet } from "@super-os/ui";
import { CollectionFilterFields } from "./CollectionFilterFields";
import type { GtdTask } from "./staticTasks";
import { toggleListItem, useCollectionForm } from "./useCollectionForm";

export function CollectionSheet({
  open,
  collection,
  tasks,
  onClose,
  onSave,
}: {
  open: boolean;
  collection: CollectionEntity | null;
  tasks: GtdTask[];
  onClose: () => void;
  onSave: (input: CreateCollectionInput, existingId?: string) => Promise<unknown>;
}) {
  const form = useCollectionForm({ open, collection, onClose, onSave });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={collection ? "Edit collection" : "New collection"}
      hideClose
    >
      <form className="tasks-sheet-form" onSubmit={(e) => void form.handleSubmit(e)}>
        {form.error ? (
          <Alert tone="danger" role="alert">
            {form.error}
          </Alert>
        ) : null}
        <div className="tasks-inspector">
          <div className="tasks-inspector-card">
            <div className="tasks-inspector-row">
              <input
                type="text"
                className="tasks-inspector-input"
                placeholder="Collection name"
                value={form.title}
                onChange={(e) => form.setTitle(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="tasks-inspector-row">
              <textarea
                rows={2}
                className="tasks-inspector-textarea"
                placeholder="Description or notes"
                value={form.note}
                onChange={(e) => form.setNote(e.target.value)}
              />
            </div>
          </div>

          <CollectionFilterFields
            types={form.types}
            setTypes={form.setTypes}
            statuses={form.statuses}
            setStatuses={form.setStatuses}
            priorities={form.priorities}
            setPriorities={form.setPriorities}
            folders={form.folders}
            setFolders={form.setFolders}
            tagsRaw={form.tagsRaw}
            setTagsRaw={form.setTagsRaw}
            owner={form.owner}
            setOwner={form.setOwner}
            dueWindow={form.dueWindow}
            setDueWindow={form.setDueWindow}
            flagged={form.flagged}
            setFlagged={form.setFlagged}
          />

          <div className="tasks-inspector-section">
            <span className="tasks-inspector-heading">Pinned entries ({form.entryIds.length})</span>
            <div className="tasks-inspector-card tasks-collection-entry-picker">
              {tasks.slice(0, 40).map((t) => (
                <label key={t.id} className="tasks-inspector-row tasks-collection-entry-option">
                  <input
                    type="checkbox"
                    checked={form.entryIds.includes(t.id)}
                    onChange={() => form.setEntryIds(toggleListItem(form.entryIds, t.id))}
                  />
                  <span className="tasks-collection-entry-title">{t.title}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="tasks-sheet-actions">
          <Button type="button" variant="soft" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" disabled={form.submitting || !form.title.trim()}>
            {form.submitting ? "Saving…" : collection ? "Save collection" : "Create collection"}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
