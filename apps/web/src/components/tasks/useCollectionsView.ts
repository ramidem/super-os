"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { CollectionEntity, CreateCollectionInput } from "@super-os/contracts";
import { useSettings } from "../settings/SettingsProvider";
import { filterEntriesByCollection } from "./collectionFilters";
import type { GtdTask } from "./staticTasks";
import { useCollections } from "./useCollections";
import { useRememberPage } from "./useTabNavigation";
import { useTaskBoardActions } from "./useTaskBoardActions";
import { useUsers } from "./useUsers";

const LAST_OPEN_KEY = "super-os.collections.lastOpen";
const LAST_OPEN_EVENT = "super-os-collection-open-change";

function readLastOpen(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(LAST_OPEN_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveLastOpen(id: string): void {
  if (typeof window === "undefined") return;
  try {
    if (id) {
      window.localStorage.setItem(LAST_OPEN_KEY, id);
    } else {
      window.localStorage.removeItem(LAST_OPEN_KEY);
    }
    window.dispatchEvent(new Event(LAST_OPEN_EVENT));
  } catch {
    return;
  }
}

function subscribeLastOpen(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(LAST_OPEN_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(LAST_OPEN_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function useCollectionsView() {
  useRememberPage("/collections");
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const taskActions = useTaskBoardActions(apiBase);
  const { tasks } = taskActions;
  const { collections, createCollection, updateCollection, deleteCollection } =
    useCollections(apiBase);
  const { users } = useUsers(apiBase);

  const activeId = useSyncExternalStore(subscribeLastOpen, readLastOpen, () => "");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<CollectionEntity | null>(null);
  const [editingTask, setEditingTask] = useState<GtdTask | null>(null);

  const toggleGroup = (id: string) => {
    saveLastOpen(activeId === id ? "" : id);
  };

  const openNewCollection = () => {
    setEditingCollection(null);
    setSheetOpen(true);
  };

  const openEditCollection = (collection: CollectionEntity) => {
    setEditingCollection(collection);
    setSheetOpen(true);
  };

  const handleDeleteCollection = async (id: string) => {
    await deleteCollection(id);
    if (activeId === id) saveLastOpen("");
  };

  const handleSaveCollection = async (input: CreateCollectionInput, existingId?: string) => {
    if (existingId) {
      await updateCollection({ id: existingId, input });
    } else {
      const created = await createCollection(input);
      saveLastOpen(created.id);
    }
  };

  const entriesByCollection = useMemo(() => {
    return collections.map((collection) => ({
      collection,
      entries: filterEntriesByCollection(tasks, collection),
    }));
  }, [collections, tasks]);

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

  return {
    apiBase,
    ...taskActions,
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
  };
}
