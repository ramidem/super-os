"use client";

import type { EntryPriority } from "@super-os/contracts";
import { InspectorSwitch } from "./TaskDateTimeSection";

const LIST_OPTIONS = ["Inbox", "Next", "Waiting", "Scheduled", "Collections", "Someday"];
const PRIORITY_OPTIONS: { value: EntryPriority; label: string }[] = [
  { value: "P0", label: "P0 — Critical" },
  { value: "P1", label: "P1 — High" },
  { value: "P2", label: "P2 — Normal" },
  { value: "P3", label: "P3 — Low" },
  { value: "P4", label: "P4 — Backlog" },
];

export function TaskOrganizationSection({
  folder,
  tagsRaw,
  flagged,
  priority,
  onChangeFolder,
  onChangeTags,
  onChangeFlagged,
  onChangePriority,
}: {
  folder: string;
  tagsRaw: string;
  flagged: boolean;
  priority: EntryPriority;
  onChangeFolder: (val: string) => void;
  onChangeTags: (val: string) => void;
  onChangeFlagged: (val: boolean) => void;
  onChangePriority: (val: EntryPriority) => void;
}) {
  return (
    <>
      <div className="tasks-inspector-section">
        <span className="tasks-inspector-heading">Organization</span>
        <div className="tasks-inspector-card">
          <div className="tasks-inspector-row">
            <span className="tasks-inspector-label">List</span>
            <select
              className="tasks-inspector-select"
              value={folder}
              onChange={(e) => onChangeFolder(e.target.value)}
            >
              {LIST_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="tasks-inspector-row">
            <span className="tasks-inspector-label"># Tags</span>
            <input
              type="text"
              className="tasks-inspector-input tasks-inspector-input-right"
              placeholder="code, calls"
              value={tagsRaw}
              onChange={(e) => onChangeTags(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="tasks-inspector-card">
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">Flag</span>
          <InspectorSwitch checked={flagged} onChange={onChangeFlagged} label="Flagged" />
        </div>
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">Priority</span>
          <select
            className="tasks-inspector-select"
            value={priority}
            onChange={(e) => onChangePriority(e.target.value as EntryPriority)}
          >
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
