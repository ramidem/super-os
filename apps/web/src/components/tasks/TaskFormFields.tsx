"use client";

import { TASK_TITLE_MAX, type EntryPriority, type UserEntity } from "@super-os/contracts";
import { MentionTextField } from "./MentionInput";
import { RepeatSection } from "./RepeatSection";
import type { RepeatSectionState } from "./repeatRule";
import { TaskDateTimeSection, toLocalIso } from "./TaskDateTimeSection";
import { TaskGoalNote } from "./TaskGoalNote";
import { LinkIcon } from "./TaskIcons";
import { TaskOrganizationSection } from "./TaskOrganizationSection";

export interface TaskFormState extends RepeatSectionState {
  title: string;
  note: string;
  url: string;
  entryType: "task" | "event" | "note";
  folder: string;
  priority: EntryPriority;
  due: string;
  startDate: string;
  alarmAt: string;
  tagsRaw: string;
  owner: string;
  flagged: boolean;
}

export const INITIAL_TASK_FORM: TaskFormState = {
  title: "",
  note: "",
  url: "",
  entryType: "task",
  folder: "Inbox",
  priority: "P2",
  due: "",
  startDate: "",
  alarmAt: "",
  repeatPreset: "",
  repeatFrequency: "weekly",
  repeatInterval: 1,
  repeatDaysOfWeek: [],
  repeatDaysOfMonth: [],
  repeatEndDate: "",
  earlyReminderMinutes: "",
  tagsRaw: "",
  owner: "",
  flagged: false,
};

export function TaskFormFields({
  form,
  set,
  users = [],
  autoFocusTitle = false,
}: {
  form: TaskFormState;
  set: <K extends keyof TaskFormState>(key: K, value: TaskFormState[K]) => void;
  users?: UserEntity[];
  autoFocusTitle?: boolean;
}) {
  const todayIso = toLocalIso(new Date());

  return (
    <div className="tasks-inspector">
      <div className="tasks-inspector-card">
        <div className="tasks-inspector-row">
          <MentionTextField
            className="tasks-inspector-input"
            placeholder="Title (@username to mention)"
            value={form.title}
            onChange={(val) => set("title", val)}
            users={users}
            required
            maxLength={TASK_TITLE_MAX}
            autoFocus={autoFocusTitle}
          />
        </div>
      </div>

      <div className="tasks-inspector-card">
        <div className="tasks-inspector-row">
          <MentionTextField
            multiline
            rows={2}
            className="tasks-inspector-textarea"
            placeholder="Notes (@username to mention)"
            value={form.note}
            onChange={(val) => set("note", val)}
            users={users}
          />
        </div>
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">
            <span className="tasks-inspector-icon">
              <LinkIcon size={15} />
            </span>
            <span>URL</span>
          </span>
          <input
            type="url"
            className="tasks-inspector-input tasks-inspector-input-right"
            placeholder="https://..."
            value={form.url}
            onChange={(e) => set("url", e.target.value)}
          />
        </div>
      </div>

      <TaskDateTimeSection
        due={form.due}
        alarmAt={form.alarmAt}
        startDate={form.startDate}
        todayIso={todayIso}
        onChangeDue={(val) => set("due", val)}
        onChangeAlarmAt={(val) => set("alarmAt", val)}
        onChangeStartDate={(val) => set("startDate", val)}
        dueNote={
          form.entryType === "task" && form.tagsRaw ? (
            <TaskGoalNote due={form.due} tagsRaw={form.tagsRaw} onUse={(val) => set("due", val)} />
          ) : null
        }
      />

      <RepeatSection
        state={form}
        set={(k, v) => set(k, v as TaskFormState[typeof k])}
        todayIso={todayIso}
        dueDate={form.due}
      />

      <TaskOrganizationSection
        folder={form.folder}
        tagsRaw={form.tagsRaw}
        flagged={form.flagged}
        priority={form.priority}
        onChangeFolder={(val) => set("folder", val)}
        onChangeTags={(val) => set("tagsRaw", val)}
        onChangeFlagged={(val) => set("flagged", val)}
        onChangePriority={(val) => set("priority", val)}
      />
    </div>
  );
}
