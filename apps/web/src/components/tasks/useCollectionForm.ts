"use client";

import { useEffect, useState, type FormEvent } from "react";
import type {
  CollectionEntity,
  CollectionFilterRules,
  CreateCollectionInput,
  EntryPriority,
  EntryStatus,
  EntryType,
} from "@super-os/contracts";

export function toggleListItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function useCollectionForm({
  open,
  collection,
  onClose,
  onSave,
}: {
  open: boolean;
  collection: CollectionEntity | null;
  onClose: () => void;
  onSave: (input: CreateCollectionInput, existingId?: string) => Promise<unknown>;
}) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [types, setTypes] = useState<EntryType[]>([]);
  const [statuses, setStatuses] = useState<EntryStatus[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [priorities, setPriorities] = useState<EntryPriority[]>([]);
  const [tagsRaw, setTagsRaw] = useState("");
  const [owner, setOwner] = useState("");
  const [dueWindow, setDueWindow] = useState("");
  const [flagged, setFlagged] = useState<"any" | "yes" | "no">("any");
  const [entryIds, setEntryIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const r = collection?.filterRules;
    setTitle(collection?.title ?? "");
    setNote(collection?.note ?? "");
    setTypes(r?.type ?? []);
    setStatuses(r?.status ?? []);
    setFolders(r?.folder ?? []);
    setPriorities(r?.priority ?? []);
    setTagsRaw((r?.tags ?? []).join(", "));
    setOwner(r?.owner ?? "");
    setDueWindow(r?.dueWindow ?? "");
    setFlagged(r?.flagged === true ? "yes" : r?.flagged === false ? "no" : "any");
    setEntryIds(collection?.entryIds ?? []);
    setError(null);
  }, [open, collection]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError(null);
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const filterRules: CollectionFilterRules = {
      ...(types.length ? { type: types } : {}),
      ...(statuses.length ? { status: statuses } : {}),
      ...(folders.length ? { folder: folders } : {}),
      ...(priorities.length ? { priority: priorities } : {}),
      ...(tags.length ? { tags } : {}),
      ...(owner.trim() ? { owner: owner.trim() } : {}),
      ...(dueWindow ? { dueWindow: dueWindow as CollectionFilterRules["dueWindow"] } : {}),
      ...(flagged !== "any" ? { flagged: flagged === "yes" } : {}),
    };
    try {
      await onSave(
        {
          title: title.trim(),
          note: note.trim() || null,
          filterRules: Object.keys(filterRules).length ? filterRules : null,
          entryIds,
        },
        collection?.id,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save collection");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    title,
    setTitle,
    note,
    setNote,
    types,
    setTypes,
    statuses,
    setStatuses,
    folders,
    setFolders,
    priorities,
    setPriorities,
    tagsRaw,
    setTagsRaw,
    owner,
    setOwner,
    dueWindow,
    setDueWindow,
    flagged,
    setFlagged,
    entryIds,
    setEntryIds,
    submitting,
    error,
    handleSubmit,
  };
}
