"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { TaskEntry } from "@super-os/contracts";
import { Badge, Card, InfoTip, Reveal } from "@super-os/ui";
import type { TriageFilter } from "../tasks/useTriageFilter";

const ROW_LIMIT = 4;

export interface TriageCardProps {
  title: string;
  tipLabel: string;
  tipText: string;
  link?: { href: string; label: string };
  tasks: TaskEntry[];
  filter: TriageFilter;
  renderMeta: (task: TaskEntry) => ReactNode;
  onOpen: (task: TaskEntry) => void;
}

export function TriageCard(props: TriageCardProps) {
  const { title, tipLabel, tipText, link, tasks, filter, renderMeta, onOpen } = props;
  if (tasks.length === 0) return null;

  return (
    <Reveal>
      <Card>
        <InfoTip corner label={tipLabel} text={tipText} />
        <h2 className="so-heading-section reports-card-head" style={{ margin: 0 }}>
          {title} <Badge className="reports-head-count">{tasks.length}</Badge>
        </h2>
        <div className="reports-stuck-list">
          {tasks.slice(0, ROW_LIMIT).map((task) => (
            <button
              key={task.id}
              type="button"
              className="reports-stuck-row"
              aria-haspopup="dialog"
              onClick={() => onOpen(task)}
            >
              <span className="reports-stuck-title">{task.title}</span>
              <span className="reports-triage-meta">{renderMeta(task)}</span>
            </button>
          ))}
        </div>
        {(link || tasks.length > ROW_LIMIT) && (
          <footer className="reports-triage-footer">
            {tasks.length > ROW_LIMIT && (
              <Link
                href={`/tasks?filter=${filter}`}
                className="so-btn so-btn-tint goal-summary-action"
              >
                View {tasks.length - ROW_LIMIT} more
              </Link>
            )}
            {link && (
              <Link
                href={link.href}
                className="so-btn so-btn-outline goal-summary-action reports-triage-open"
              >
                {link.label}
              </Link>
            )}
          </footer>
        )}
      </Card>
    </Reveal>
  );
}
