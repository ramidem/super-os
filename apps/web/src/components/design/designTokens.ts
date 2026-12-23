export type TabId = "overview" | "colors" | "components" | "feedback" | "finance" | "tasks";

export const TABS: { value: TabId; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "colors", label: "Colors" },
  { value: "components", label: "Components" },
  { value: "feedback", label: "Toasts & Forms" },
  { value: "finance", label: "Finance" },
  { value: "tasks", label: "Tasks" },
];

export const SURFACE_TOKENS = [
  { name: "Canvas", token: "--so-bg", light: "#f2f2f7", dark: "#000000" },
  { name: "Card", token: "--so-card", light: "#ffffff", dark: "#1c1c1e" },
  { name: "Field", token: "--so-field", light: "#e5e5ea", dark: "#2c2c2e" },
  { name: "Text Primary", token: "--so-text", light: "#1c1c1e", dark: "#f2f2f7" },
  { name: "Text Secondary", token: "--so-text-secondary", light: "#6c6c70", dark: "#98989f" },
];

export const ACCENT_TOKENS = [
  { name: "Move (Critical)", token: "--so-move", note: "Super Finance" },
  { name: "Exercise (Positive)", token: "--so-exercise", note: "Super Finance" },
  { name: "Stand (Focus)", token: "--so-stand", note: "Super Finance" },
  { name: "Notes Accent", token: "--so-accent", note: "Super Task" },
  { name: "Warn (Soon)", token: "--so-warn", note: "Super Finance" },
  { name: "Purple (Avalanche)", token: "--so-purple", note: "Super Finance" },
  { name: "Danger", token: "--so-danger", note: "Super Task" },
];

export interface DemoTask {
  id: string;
  title: string;
  folder: string;
  priority: "P0" | "P1" | "P2";
  instruction?: string;
  done: boolean;
}

export const INITIAL_TASKS: DemoTask[] = [
  {
    id: "t1",
    title: "Connect Firebase project credentials",
    folder: "Engineering",
    priority: "P1",
    instruction: "Copy .env.example to .env and set DATABASE_DRIVER=firebase.",
    done: false,
  },
  {
    id: "t2",
    title: "Review unified light & OLED dark tokens",
    folder: "Design",
    priority: "P2",
    done: true,
  },
  {
    id: "t3",
    title: "Add remote origin for ramidem/super-os",
    folder: "Engineering",
    priority: "P0",
    instruction: "git remote add origin <repo-url> && git push -u origin main",
    done: false,
  },
];
