import type { TaskRecurrenceFrequency, TaskRecurrenceRule } from "@super-os/contracts";

export type RepeatPreset =
  | ""
  | "daily"
  | "weekdays"
  | "weekends"
  | "weekly"
  | "biweekly"
  | "monthly"
  | "quarterly"
  | "semiannual"
  | "yearly"
  | "custom";

export interface RepeatSectionState {
  repeatPreset: RepeatPreset;
  repeatFrequency: TaskRecurrenceFrequency;
  repeatInterval: number;
  repeatDaysOfWeek: number[];
  repeatDaysOfMonth: number[];
  repeatEndDate: string;
  earlyReminderMinutes: number | "";
}

export const REPEAT_PRESETS: { value: RepeatPreset; label: string }[] = [
  { value: "", label: "Never" },
  { value: "daily", label: "Daily" },
  { value: "weekdays", label: "Weekdays" },
  { value: "weekends", label: "Weekends" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Biweekly" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Every 3 Months" },
  { value: "semiannual", label: "Every 6 Months" },
  { value: "yearly", label: "Yearly" },
  { value: "custom", label: "Custom" },
];

export const UNIT_OPTIONS: { value: TaskRecurrenceFrequency; label: string }[] = [
  { value: "daily", label: "Day" },
  { value: "weekly", label: "Week" },
  { value: "monthly", label: "Month" },
  { value: "yearly", label: "Year" },
];

export const EARLY_OPTIONS: { value: number | ""; label: string }[] = [
  { value: "", label: "None" },
  { value: 1440, label: "1 day before" },
  { value: 2880, label: "2 days before" },
  { value: 10080, label: "1 week before" },
  { value: 20160, label: "2 weeks before" },
  { value: 43200, label: "1 month before" },
  { value: 129600, label: "3 months before" },
  { value: 259200, label: "6 months before" },
];

export function buildRecurrenceRule(state: RepeatSectionState): TaskRecurrenceRule | null {
  const end = state.repeatEndDate ? { endDate: state.repeatEndDate } : {};
  switch (state.repeatPreset) {
    case "":
      return null;
    case "daily":
      return { frequency: "daily", interval: 1, ...end };
    case "weekdays":
      return { frequency: "weekly", interval: 1, daysOfWeek: [1, 2, 3, 4, 5], ...end };
    case "weekends":
      return { frequency: "weekly", interval: 1, daysOfWeek: [0, 6], ...end };
    case "weekly":
      return { frequency: "weekly", interval: 1, ...end };
    case "biweekly":
      return { frequency: "weekly", interval: 2, ...end };
    case "monthly":
      return { frequency: "monthly", interval: 1, ...end };
    case "quarterly":
      return { frequency: "monthly", interval: 3, ...end };
    case "semiannual":
      return { frequency: "monthly", interval: 6, ...end };
    case "yearly":
      return { frequency: "yearly", interval: 1, ...end };
    case "custom":
      return {
        frequency: state.repeatFrequency,
        interval: state.repeatInterval,
        ...(state.repeatFrequency === "weekly" && state.repeatDaysOfWeek.length > 0
          ? { daysOfWeek: state.repeatDaysOfWeek }
          : {}),
        ...(state.repeatFrequency === "monthly" && state.repeatDaysOfMonth.length > 0
          ? { daysOfMonth: state.repeatDaysOfMonth }
          : {}),
        ...end,
      };
  }
}
