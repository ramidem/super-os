"use client";

import type { EntryPriority, EntryStatus, EntryType } from "@super-os/contracts";
import { toggleListItem } from "./useCollectionForm";

const TYPES: EntryType[] = ["task", "note", "event"];
const STATUSES: EntryStatus[] = ["open", "done", "dropped"];
const PRIORITIES: EntryPriority[] = ["P0", "P1", "P2", "P3", "P4"];
const FOLDERS = ["Inbox", "Today", "Next", "Scheduled", "Waiting", "Collections", "Someday"];

function ChipGroup<T extends string>({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: T[];
  selected: T[];
  onChange: (next: T[]) => void;
}) {
  return (
    <div className="tasks-inspector-row tasks-collection-chips-row">
      <span className="tasks-inspector-label">{label}</span>
      <div className="tasks-filter-row">
        {options.map((item) => (
          <button
            key={item}
            type="button"
            className={`tasks-filter-chip${selected.includes(item) ? " tasks-filter-chip-active" : ""}`}
            onClick={() => onChange(toggleListItem(selected, item))}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CollectionFilterFields({
  types,
  setTypes,
  statuses,
  setStatuses,
  priorities,
  setPriorities,
  folders,
  setFolders,
  tagsRaw,
  setTagsRaw,
  owner,
  setOwner,
  dueWindow,
  setDueWindow,
  flagged,
  setFlagged,
}: {
  types: EntryType[];
  setTypes: (next: EntryType[]) => void;
  statuses: EntryStatus[];
  setStatuses: (next: EntryStatus[]) => void;
  priorities: EntryPriority[];
  setPriorities: (next: EntryPriority[]) => void;
  folders: string[];
  setFolders: (next: string[]) => void;
  tagsRaw: string;
  setTagsRaw: (next: string) => void;
  owner: string;
  setOwner: (next: string) => void;
  dueWindow: string;
  setDueWindow: (next: string) => void;
  flagged: "any" | "yes" | "no";
  setFlagged: (next: "any" | "yes" | "no") => void;
}) {
  return (
    <div className="tasks-inspector-section">
      <span className="tasks-inspector-heading">Filter rules</span>
      <div className="tasks-inspector-card">
        <ChipGroup label="Type" options={TYPES} selected={types} onChange={setTypes} />
        <ChipGroup label="Status" options={STATUSES} selected={statuses} onChange={setStatuses} />
        <ChipGroup
          label="Priority"
          options={PRIORITIES}
          selected={priorities}
          onChange={setPriorities}
        />
        <ChipGroup label="Folder" options={FOLDERS} selected={folders} onChange={setFolders} />
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">Tags</span>
          <input
            type="text"
            className="tasks-inspector-input tasks-inspector-input-right"
            placeholder="work, urgent"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
          />
        </div>
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">Owner</span>
          <input
            type="text"
            className="tasks-inspector-input tasks-inspector-input-right"
            placeholder="username"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
          />
        </div>
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">Due window</span>
          <select
            className="tasks-inspector-select"
            value={dueWindow}
            onChange={(e) => setDueWindow(e.target.value)}
          >
            <option value="">Any</option>
            <option value="overdue">Overdue</option>
            <option value="today">Today</option>
            <option value="week">This week</option>
            <option value="none">No due date</option>
          </select>
        </div>
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">Flagged</span>
          <select
            className="tasks-inspector-select"
            value={flagged}
            onChange={(e) => setFlagged(e.target.value as "any" | "yes" | "no")}
          >
            <option value="any">Any</option>
            <option value="yes">Flagged only</option>
            <option value="no">Unflagged only</option>
          </select>
        </div>
      </div>
    </div>
  );
}
