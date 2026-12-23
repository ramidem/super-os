import type { AppHeaderItem } from "./AppHeader";
import { CheckIcon, FolderIcon, LayoutGridIcon, SettingsIcon } from "./Icons";

export interface SuperOsHeaderItemsOptions {
  currentApp?: "os" | "web" | "tasks";
  osUrl?: string;
  tasksUrl?: string;
}

export function createSuperOsHeaderItems(
  _options: SuperOsHeaderItemsOptions = {},
): AppHeaderItem[] {
  return [
    {
      id: "os",
      label: "Super OS",
      href: "/",
      description: "Reports & overview",
      icon: <LayoutGridIcon size={17} />,
    },
    {
      id: "tasks",
      label: "Super Tasks",
      href: "/tasks",
      description: "Tasks, notes & reviews",
      icon: <CheckIcon size={17} />,
      separatorBefore: true,
    },
    {
      id: "collections",
      label: "Super Collections",
      href: "/collections",
      description: "Grouped tasks & filters",
      icon: <FolderIcon size={17} />,
    },
    {
      id: "settings",
      label: "Settings",
      href: "/settings",
      description: "Appearance & API",
      icon: <SettingsIcon size={17} />,
      separatorBefore: true,
    },
  ];
}
