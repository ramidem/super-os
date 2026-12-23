import { apiFetchJson } from "@super-os/ui";
import type {
  AttachmentEntity,
  CollectionEntity,
  CreateAttachmentInput,
  CreateCollectionInput,
  CreateEntryInput,
  EntryAction,
  EntryEntity,
  EntryStateFilter,
  EntryType,
  MigrateEntryInput,
  PutWeeklyReviewInput,
  UpdateCollectionInput,
  UpdateEntryInput,
  UserEntity,
  WeeklyReviewEntity,
} from "@super-os/contracts";

export function toFriendlyApiError(err: unknown, action: string): string {
  const raw = err instanceof Error ? err.message : "";
  if (/cannot (get|post|put|patch|delete) \/api/i.test(raw) || /404/.test(raw)) {
    return `${action} isn't available yet — restart or update the API server.`;
  }
  if (/failed to fetch|networkerror|econnrefused|load failed/i.test(raw)) {
    return `Can't reach the API server to ${action.toLowerCase()}.`;
  }
  if (/401|403|unauthorized|forbidden/i.test(raw)) {
    return `Please sign in to ${action.toLowerCase()}.`;
  }
  return `Couldn't ${action.toLowerCase()}. Please try again.`;
}

export function fetchEntries(
  apiBase: string,
  state: EntryStateFilter,
  signal?: AbortSignal,
  type?: EntryType,
): Promise<EntryEntity[]> {
  const qs = new URLSearchParams({ state });
  if (type) qs.set("type", type);
  return apiFetchJson<EntryEntity[]>(
    `${apiBase}/entries?${qs.toString()}`,
    { signal, cache: "no-store" },
    "web",
  );
}

export function createEntry(apiBase: string, input: CreateEntryInput): Promise<EntryEntity> {
  return apiFetchJson<EntryEntity>(
    `${apiBase}/entries`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    "web",
  );
}

export function actOnEntry(apiBase: string, id: string, action: EntryAction): Promise<EntryEntity> {
  return apiFetchJson<EntryEntity>(
    `${apiBase}/entries/${encodeURIComponent(id)}/${action}`,
    { method: "POST" },
    "web",
  );
}

export function updateEntry(
  apiBase: string,
  id: string,
  input: UpdateEntryInput,
): Promise<EntryEntity> {
  return apiFetchJson<EntryEntity>(
    `${apiBase}/entries/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
    "web",
  );
}

export function migrateEntry(
  apiBase: string,
  id: string,
  input?: MigrateEntryInput,
): Promise<EntryEntity> {
  return apiFetchJson<EntryEntity>(
    `${apiBase}/entries/${encodeURIComponent(id)}/migrate`,
    {
      method: "POST",
      body: JSON.stringify(input ?? {}),
    },
    "web",
  );
}

export function fetchCollections(
  apiBase: string,
  signal?: AbortSignal,
): Promise<CollectionEntity[]> {
  return apiFetchJson<CollectionEntity[]>(
    `${apiBase}/collections`,
    { signal, cache: "no-store" },
    "web",
  );
}

export function createCollection(
  apiBase: string,
  input: CreateCollectionInput,
): Promise<CollectionEntity> {
  return apiFetchJson<CollectionEntity>(
    `${apiBase}/collections`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    "web",
  );
}

export function updateCollection(
  apiBase: string,
  id: string,
  input: UpdateCollectionInput,
): Promise<CollectionEntity> {
  return apiFetchJson<CollectionEntity>(
    `${apiBase}/collections/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
    "web",
  );
}

export function deleteCollection(apiBase: string, id: string): Promise<{ deleted: true }> {
  return apiFetchJson<{ deleted: true }>(
    `${apiBase}/collections/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    "web",
  );
}

export function fetchAttachments(
  apiBase: string,
  entryId: string,
  signal?: AbortSignal,
): Promise<AttachmentEntity[]> {
  return apiFetchJson<AttachmentEntity[]>(
    `${apiBase}/attachments?entryId=${encodeURIComponent(entryId)}`,
    { signal, cache: "no-store" },
    "web",
  );
}

export function createAttachment(
  apiBase: string,
  input: CreateAttachmentInput,
): Promise<AttachmentEntity> {
  return apiFetchJson<AttachmentEntity>(
    `${apiBase}/attachments`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    "web",
  );
}

export function deleteAttachment(apiBase: string, id: string): Promise<{ deleted: true }> {
  return apiFetchJson<{ deleted: true }>(
    `${apiBase}/attachments/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    "web",
  );
}

export function fetchUsers(apiBase: string, signal?: AbortSignal): Promise<UserEntity[]> {
  return apiFetchJson<UserEntity[]>(`${apiBase}/users`, { signal, cache: "no-store" }, "web");
}

export function fetchReviews(apiBase: string, signal?: AbortSignal): Promise<WeeklyReviewEntity[]> {
  return apiFetchJson<WeeklyReviewEntity[]>(
    `${apiBase}/reviews`,
    { signal, cache: "no-store" },
    "web",
  );
}

export function saveReview(
  apiBase: string,
  week: string,
  input: PutWeeklyReviewInput,
): Promise<WeeklyReviewEntity> {
  return apiFetchJson<WeeklyReviewEntity>(
    `${apiBase}/reviews/${encodeURIComponent(week)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
    "web",
  );
}

export const fetchTasks = fetchEntries;
export const createTask = createEntry;
export const actOnTask = actOnEntry;
export const updateTask = updateEntry;
export const migrateTask = migrateEntry;
