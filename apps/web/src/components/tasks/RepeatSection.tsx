"use client";

import type { TaskRecurrenceFrequency } from "@super-os/contracts";
import { BellIcon, RepeatIcon } from "./TaskIcons";
import {
  EARLY_OPTIONS,
  REPEAT_PRESETS,
  UNIT_OPTIONS,
  type RepeatPreset,
  type RepeatSectionState,
} from "./repeatRule";

const DOW_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const DOM_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

function toggleNum(list: number[], val: number): number[] {
  return list.includes(val) ? list.filter((n) => n !== val) : [...list, val].sort((a, b) => a - b);
}

export function RepeatSection({
  state,
  set,
  todayIso,
  dueDate,
}: {
  state: RepeatSectionState;
  set: <K extends keyof RepeatSectionState>(key: K, value: RepeatSectionState[K]) => void;
  todayIso: string;
  dueDate: string;
}) {
  return (
    <div className="tasks-inspector-card">
      <div className="tasks-inspector-row">
        <span className="tasks-inspector-label">
          <span className="tasks-inspector-icon">
            <RepeatIcon size={15} />
          </span>
          <span>Repeat</span>
        </span>
        <select
          className="tasks-inspector-select"
          value={state.repeatPreset}
          onChange={(e) => set("repeatPreset", e.target.value as RepeatPreset)}
        >
          {REPEAT_PRESETS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {state.repeatPreset === "custom" ? (
        <>
          <div className="tasks-repeat-custom">
            <span>Every</span>
            <input
              type="number"
              min={1}
              max={365}
              className="tasks-repeat-interval"
              value={state.repeatInterval}
              onChange={(e) => set("repeatInterval", Math.max(1, Number(e.target.value) || 1))}
            />
            <select
              className="tasks-inspector-select"
              value={state.repeatFrequency}
              onChange={(e) => set("repeatFrequency", e.target.value as TaskRecurrenceFrequency)}
            >
              {UNIT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {state.repeatFrequency === "weekly" ? (
            <div className="tasks-dow-grid">
              {DOW_LABELS.map((lbl, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`tasks-grid-pill${state.repeatDaysOfWeek.includes(idx) ? " is-active" : ""}`}
                  onClick={() => set("repeatDaysOfWeek", toggleNum(state.repeatDaysOfWeek, idx))}
                >
                  {lbl}
                </button>
              ))}
            </div>
          ) : null}
          {state.repeatFrequency === "monthly" ? (
            <div className="tasks-dom-grid">
              {DOM_DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  className={`tasks-grid-pill${state.repeatDaysOfMonth.includes(day) ? " is-active" : ""}`}
                  onClick={() => set("repeatDaysOfMonth", toggleNum(state.repeatDaysOfMonth, day))}
                >
                  {day}
                </button>
              ))}
            </div>
          ) : null}
        </>
      ) : null}

      {state.repeatPreset ? (
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">End Repeat</span>
          <div className="tasks-inspector-right-group">
            <select
              className="tasks-inspector-select"
              value={state.repeatEndDate ? "date" : "never"}
              onChange={(e) =>
                set("repeatEndDate", e.target.value === "date" ? dueDate || todayIso : "")
              }
            >
              <option value="never">Never</option>
              <option value="date">On Date</option>
            </select>
            {state.repeatEndDate ? (
              <input
                type="date"
                className="tasks-inspector-input tasks-inspector-date"
                value={state.repeatEndDate}
                onChange={(e) => set("repeatEndDate", e.target.value)}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="tasks-inspector-row">
        <span className="tasks-inspector-label">
          <span className="tasks-inspector-icon">
            <BellIcon size={15} />
          </span>
          <span>Early Reminder</span>
        </span>
        <select
          className="tasks-inspector-select"
          value={state.earlyReminderMinutes}
          onChange={(e) =>
            set("earlyReminderMinutes", e.target.value === "" ? "" : Number(e.target.value))
          }
        >
          {EARLY_OPTIONS.map((o) => (
            <option key={String(o.value)} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
