"use client";

import { useEffect, useState } from "react";
import type { CreateEntryInput, UpdateEntryInput } from "@super-os/contracts";
import type { GtdTask } from "./staticTasks";
import { buildRecurrenceRule } from "./repeatRule";
import { INITIAL_TASK_FORM, type TaskFormState } from "./TaskFormFields";
import { useTaskGoals } from "./useTaskGoals";

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function taskToFormState(task: GtdTask): TaskFormState {
  const alarms = task.type === "note" ? undefined : task.alarms;
  const atAlarm = alarms?.find((a) => "at" in a && a.at);
  const offsetAlarm = alarms?.find((a) => "offsetMinutes" in a && a.offsetMinutes !== undefined);
  const rule = task.type === "note" ? undefined : task.recurrenceRule;
  return {
    ...INITIAL_TASK_FORM,
    title: task.title,
    note: task.note ?? "",
    url: task.url ?? "",
    entryType: task.type,
    folder: task.folder ?? "Inbox",
    priority: task.type === "task" ? task.priority : "P2",
    due: task.type === "task" ? (task.due ?? "") : "",
    startDate: task.type === "note" ? "" : (task.startDate ?? ""),
    alarmAt: toLocalDateTimeInput(atAlarm && "at" in atAlarm ? atAlarm.at : null),
    earlyReminderMinutes:
      offsetAlarm && "offsetMinutes" in offsetAlarm && typeof offsetAlarm.offsetMinutes === "number"
        ? offsetAlarm.offsetMinutes
        : "",
    repeatPreset: rule ? "custom" : "",
    repeatFrequency: rule?.frequency ?? "weekly",
    repeatInterval: rule?.interval ?? 1,
    repeatDaysOfWeek: rule?.daysOfWeek ?? [],
    repeatDaysOfMonth: rule?.daysOfMonth ?? [],
    repeatEndDate: rule?.endDate ?? "",
    tagsRaw: (task.tags ?? []).join(", "),
    owner: task.owner ?? "",
    flagged: Boolean(task.flagged),
  };
}

interface UseAddTaskSheetOptions {
  open: boolean;
  task: GtdTask | null;
  onClose: () => void;
  onAdd: (input: CreateEntryInput) => Promise<unknown>;
  onSave?: (id: string, input: UpdateEntryInput) => Promise<unknown>;
}

export function useAddTaskSheet({ open, task, onClose, onAdd, onSave }: UseAddTaskSheetOptions) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState<TaskFormState>(INITIAL_TASK_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A goal task needs a due date; finished ones are left as they were.
  const { dueDefault } = useTaskGoals(form.tagsRaw, task?.createdAt, Boolean(form.repeatPreset));
  const needsDue = form.entryType === "task" && (task?.type !== "task" || task.status === "open");
  const shown = needsDue && !form.due ? { ...form, due: dueDefault } : form;

  useEffect(() => {
    if (!open) return;
    setForm(task ? taskToFormState(task) : INITIAL_TASK_FORM);
    setError(null);
  }, [open, task]);

  const set = <K extends keyof TaskFormState>(key: K, value: TaskFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleClose = () => {
    setForm(INITIAL_TASK_FORM);
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    setSubmitting(true);
    setError(null);
    const owner = form.owner.trim() || null;
    const alarms = [
      ...(form.alarmAt ? [{ at: new Date(form.alarmAt).toISOString() }] : []),
      ...(form.earlyReminderMinutes !== "" ? [{ offsetMinutes: form.earlyReminderMinutes }] : []),
    ];
    const payload = {
      title,
      note: form.note.trim() || null,
      type: form.entryType,
      folder: owner && form.folder === "Inbox" ? "Waiting" : form.folder,
      priority: form.priority,
      due: shown.due.trim() || null,
      startDate: form.startDate.trim() || null,
      owner,
      alarms,
      url: form.url.trim() || null,
      tags: form.tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      flagged: form.flagged,
      recurrenceRule: buildRecurrenceRule(shown),
    };
    try {
      if (task && onSave) {
        await onSave(task.id, payload);
      } else {
        await onAdd(payload);
      }
      handleClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : isEdit ? "Could not save task" : "Could not add task",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return {
    isEdit,
    form: shown,
    set,
    submitting,
    error,
    handleClose,
    handleSubmit,
  };
}
