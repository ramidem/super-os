"use client";

import {
  AccentIcon,
  ActivityIcon,
  ArrowUpIcon,
  Card,
  CheckIcon,
  ChevronDownIcon,
  ChevronIcon,
  ChevronUpIcon,
  CloseIcon,
  DangerIcon,
  FolderIcon,
  InfoIcon,
  MoreIcon,
  PencilIcon,
  PlusIcon,
  SparklesIcon,
  SuccessIcon,
  TrashIcon,
  WarnIcon,
} from "@super-os/ui";

const ICON_ITEMS = [
  { name: "CheckIcon", label: "Check", render: () => <CheckIcon size={20} /> },
  { name: "ChevronIcon", label: "ChevronRight", render: () => <ChevronIcon size={20} /> },
  { name: "ChevronDownIcon", label: "ChevronDown", render: () => <ChevronDownIcon size={20} /> },
  { name: "ChevronUpIcon", label: "ChevronUp", render: () => <ChevronUpIcon size={20} /> },
  { name: "FolderIcon", label: "Folder", render: () => <FolderIcon size={20} /> },
  { name: "PlusIcon", label: "Plus", render: () => <PlusIcon size={20} /> },
  { name: "PencilIcon", label: "Pencil", render: () => <PencilIcon size={20} /> },
  { name: "TrashIcon", label: "Trash2", render: () => <TrashIcon size={20} /> },
  { name: "CloseIcon", label: "X", render: () => <CloseIcon size={20} /> },
  { name: "InfoIcon", label: "Info", render: () => <InfoIcon size={20} /> },
  { name: "MoreIcon", label: "MoreHorizontal", render: () => <MoreIcon size={20} /> },
  { name: "SuccessIcon", label: "CheckCircle2", render: () => <SuccessIcon size={20} /> },
  { name: "WarnIcon", label: "AlertTriangle", render: () => <WarnIcon size={20} /> },
  { name: "DangerIcon", label: "XCircle", render: () => <DangerIcon size={20} /> },
  { name: "AccentIcon", label: "Sparkles (sm)", render: () => <AccentIcon size={20} /> },
  { name: "SparklesIcon", label: "Sparkles", render: () => <SparklesIcon size={20} /> },
  { name: "ActivityIcon", label: "Activity", render: () => <ActivityIcon size={20} /> },
  { name: "ArrowUpIcon", label: "ArrowUp", render: () => <ArrowUpIcon size={20} /> },
];

export function IconsShowcase() {
  return (
    <section>
      <h2 className="so-heading-section">Icons (Lucide)</h2>
      <Card>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(8.5rem, 1fr))",
            gap: "0.75rem",
          }}
        >
          {ICON_ITEMS.map((item) => (
            <div
              key={item.name}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.9rem 0.6rem",
                borderRadius: "var(--so-radius-card-compact)",
                background: "var(--so-field)",
                color: "var(--so-text)",
                textAlign: "center",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: "2.25rem",
                  height: "2.25rem",
                  borderRadius: "50%",
                  background: "var(--so-card)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {item.render()}
              </span>
              <span style={{ fontSize: "0.82rem", fontWeight: 600 }}>{item.name}</span>
              <span className="so-secondary so-mono" style={{ fontSize: "0.72rem" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
