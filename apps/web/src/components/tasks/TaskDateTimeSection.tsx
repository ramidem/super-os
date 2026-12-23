"use client";

import type { ReactNode } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { BellIcon, CalendarIcon } from "./TaskIcons";

function parseIsoDate(iso: string): Date | undefined {
  if (!iso) return undefined;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function formatDateLabel(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function toLocalIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysIso(baseIso: string, days: number): string {
  const base = parseIsoDate(baseIso) ?? new Date();
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return toLocalIso(next);
}

export function InspectorSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <label className="tasks-switch">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={label}
      />
      <span className="tasks-switch-track">
        <span className="tasks-switch-thumb" />
      </span>
    </label>
  );
}

export function TaskDateTimeSection({
  due,
  alarmAt,
  startDate,
  todayIso,
  onChangeDue,
  onChangeAlarmAt,
  onChangeStartDate,
  dueNote,
}: {
  due: string;
  alarmAt: string;
  startDate: string;
  todayIso: string;
  onChangeDue: (val: string) => void;
  onChangeAlarmAt: (val: string) => void;
  onChangeStartDate: (val: string) => void;
  dueNote?: ReactNode;
}) {
  const hasDue = Boolean(due);
  const hasAlarm = Boolean(alarmAt);

  return (
    <div className="tasks-inspector-section">
      <span className="tasks-inspector-heading">Date &amp; Time</span>
      <div className="tasks-inspector-card">
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">
            <span className="tasks-inspector-icon">
              <CalendarIcon size={15} />
            </span>
            <span className="tasks-inspector-label-stack">
              <span>Due date</span>
              {hasDue ? (
                <span className="tasks-inspector-subvalue">{formatDateLabel(due)}</span>
              ) : null}
            </span>
          </span>
          <InspectorSwitch
            checked={hasDue}
            onChange={(on) => onChangeDue(on ? todayIso : "")}
            label="Toggle due date"
          />
        </div>
        {dueNote}
        {hasDue ? (
          <div className="tasks-daypicker">
            <div className="tasks-daypicker-presets">
              {[
                { label: "Today", iso: todayIso },
                { label: "Tomorrow", iso: addDaysIso(todayIso, 1) },
                { label: "Next week", iso: addDaysIso(todayIso, 7) },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className={`tasks-filter-chip${due === preset.iso ? " tasks-filter-chip-active" : ""}`}
                  onClick={() => onChangeDue(preset.iso)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <DayPicker
              mode="single"
              selected={parseIsoDate(due)}
              defaultMonth={parseIsoDate(due)}
              onSelect={(date) => onChangeDue(date ? toLocalIso(date) : "")}
            />
          </div>
        ) : null}
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">
            <span className="tasks-inspector-icon">
              <BellIcon size={15} />
            </span>
            <span>Reminder</span>
          </span>
          <InspectorSwitch
            checked={hasAlarm}
            onChange={(on) => onChangeAlarmAt(on ? `${todayIso}T09:00` : "")}
            label="Toggle reminder"
          />
        </div>
        {hasAlarm ? (
          <div className="tasks-inspector-subrow">
            <input
              type="datetime-local"
              className="tasks-inspector-input"
              value={alarmAt}
              onChange={(e) => onChangeAlarmAt(e.target.value)}
            />
          </div>
        ) : null}
        <div className="tasks-inspector-row">
          <span className="tasks-inspector-label">Start Date</span>
          <input
            type="date"
            className="tasks-inspector-input tasks-inspector-date"
            value={startDate}
            onChange={(e) => onChangeStartDate(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
