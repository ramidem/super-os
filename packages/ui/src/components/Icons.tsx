import React from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Folder,
  Image,
  Info,
  ListFilter,
  LayoutGrid,
  Moon,
  MoreHorizontal,
  MoreVertical,
  Pencil,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

export function CheckIcon({ size = 14 }: { size?: number }) {
  return <Check size={size} strokeWidth={3} aria-hidden="true" />;
}

export function ChevronDownIcon({ size = 16 }: { size?: number }) {
  return <ChevronDown className="so-app-caret" size={size} strokeWidth={2.2} aria-hidden="true" />;
}

export function ChevronIcon({ size = 16 }: { size?: number }) {
  return <ChevronRight className="so-chevron" size={size} strokeWidth={2} aria-hidden="true" />;
}

export function ChevronUpIcon({ size = 16 }: { size?: number }) {
  return (
    <ChevronUp className="so-toast-chevron" size={size} strokeWidth={2.2} aria-hidden="true" />
  );
}

export function FilterIcon({ size = 16 }: { size?: number }) {
  return <ListFilter size={size} strokeWidth={2.2} aria-hidden="true" />;
}

export function FolderIcon({ size = 16 }: { size?: number }) {
  return <Folder className="so-folder-icon" size={size} strokeWidth={2} aria-hidden="true" />;
}

export function LayoutGridIcon({ size = 16 }: { size?: number }) {
  return <LayoutGrid size={size} strokeWidth={2} aria-hidden="true" />;
}

export function PlusIcon({ size = 18 }: { size?: number }) {
  return <Plus size={size} strokeWidth={2.2} aria-hidden="true" />;
}

export function InfoIcon({ size = 16 }: { size?: number }) {
  return <Info size={size} strokeWidth={2.1} aria-hidden="true" />;
}

export function SuccessIcon({ size = 16 }: { size?: number }) {
  return <CheckCircle2 size={size} strokeWidth={2.1} aria-hidden="true" />;
}

export function WarnIcon({ size = 16 }: { size?: number }) {
  return <AlertTriangle size={size} strokeWidth={2.1} aria-hidden="true" />;
}

export function DangerIcon({ size = 16 }: { size?: number }) {
  return <XCircle size={size} strokeWidth={2.1} aria-hidden="true" />;
}

export function AccentIcon({ size = 16 }: { size?: number }) {
  return <Sparkles size={size} strokeWidth={2.1} aria-hidden="true" />;
}

export function CloseIcon({ size = 16 }: { size?: number }) {
  return <X size={size} strokeWidth={2.2} aria-hidden="true" />;
}

export function SparklesIcon({ size = 24 }: { size?: number }) {
  return <Sparkles size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export function ActivityIcon({ size = 24 }: { size?: number }) {
  return <Activity size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export function SunIcon({ size = 18 }: { size?: number }) {
  return <Sun size={size} strokeWidth={2} aria-hidden="true" />;
}

export function MoonIcon({ size = 18 }: { size?: number }) {
  return <Moon size={size} strokeWidth={2} aria-hidden="true" />;
}

export function SettingsIcon({ size = 18 }: { size?: number }) {
  return <Settings size={size} strokeWidth={2} aria-hidden="true" />;
}

export function PencilIcon({ size = 16 }: { size?: number }) {
  return <Pencil size={size} strokeWidth={2} aria-hidden="true" />;
}

export function TrashIcon({ size = 16 }: { size?: number }) {
  return <Trash2 size={size} strokeWidth={2} aria-hidden="true" />;
}

export function ImageIcon({ size = 16 }: { size?: number }) {
  return <Image size={size} strokeWidth={1.6} aria-hidden="true" />;
}

export function ArrowUpIcon({ size = 14 }: { size?: number }) {
  return <ArrowUp size={size} strokeWidth={2.4} aria-hidden="true" />;
}

export function MoreIcon({ size = 18, vertical }: { size?: number; vertical?: boolean }) {
  const Dots = vertical ? MoreVertical : MoreHorizontal;
  return <Dots size={size} strokeWidth={2} aria-hidden="true" />;
}
