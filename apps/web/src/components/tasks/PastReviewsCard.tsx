"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  ChevronIcon,
  EmptyState,
  PlusIcon,
  Skeleton,
  SparklesIcon,
} from "@super-os/ui";
import { AppShellHeader } from "../layout/AppShellHeader";
import { GtdTaskRow } from "./GtdTaskRow";
import { ReflectionForm } from "./ReflectionForm";
import type { GtdTask } from "./staticTasks";
import { usePastReviews } from "./usePastReviews";
import { useRememberPage } from "./useTabNavigation";

export function ReviewsBoard() {
  const router = useRouter();
  useRememberPage("/past-reviews");
  const { reviews, isLoading, openIds, openTasksIds, toggleOpen, toggleTasksOpen, handleUpdate } =
    usePastReviews();

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={`${reviews.length} reviews`}
        trailing={
          <Button
            variant="accent"
            onClick={() => router.push("/reviews")}
            aria-label="New weekly review"
            title="New weekly review"
          >
            <PlusIcon size={15} />
            Review
          </Button>
        }
      />

      {isLoading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={88} />
          <Skeleton height={88} />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title="No weekly reviews yet"
          description="Save your first weekly reflection from Reviews."
        />
      ) : (
        <div className="tasks-stack">
          {reviews.map((entry) => {
            const isOpen = Boolean(openIds[entry.id]);
            const linked = (entry.linkedEntries ?? []) as GtdTask[];
            return (
              <Card key={entry.id} className="tasks-review-card">
                <button
                  type="button"
                  className="tasks-review-header-btn"
                  onClick={() => toggleOpen(entry.id)}
                  aria-expanded={isOpen}
                >
                  <div className="tasks-meta-icon">
                    <Badge tone="accent">{entry.week}</Badge>
                    <span className="so-secondary" style={{ fontSize: "0.82rem" }}>
                      {entry.savedAt}
                    </span>
                    {linked.length > 0 ? <Badge tone="muted">{linked.length} tasks</Badge> : null}
                  </div>
                  <span className={`tasks-review-chevron ${isOpen ? "is-open" : ""}`}>
                    <ChevronIcon size={16} />
                  </span>
                </button>

                {isOpen ? (
                  <div className="tasks-past-stack">
                    <div className="tasks-row-top">
                      <Link
                        href={`/past-reviews/${encodeURIComponent(entry.id)}`}
                        className="tasks-gtd-link so-secondary"
                        style={{ fontSize: "0.82rem" }}
                      >
                        Open review
                      </Link>
                    </div>
                    {linked.length > 0 ? (
                      <div className="tasks-linked-section">
                        <button
                          type="button"
                          className="tasks-inline-toggle"
                          onClick={() => toggleTasksOpen(entry.id)}
                          aria-expanded={Boolean(openTasksIds[entry.id])}
                        >
                          <span className="tasks-past-label">Linked tasks</span>
                          <Badge tone="muted">{linked.length}</Badge>
                          <span
                            className={`tasks-review-chevron ${openTasksIds[entry.id] ? "is-open" : ""}`}
                          >
                            <ChevronIcon size={14} />
                          </span>
                        </button>
                        {openTasksIds[entry.id] ? (
                          <div className="tasks-stack">
                            {linked.map((t) => (
                              <GtdTaskRow key={t.id} task={t} readOnly />
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                    <ReflectionForm
                      idPrefix={entry.id}
                      initialWell={entry.wentWell}
                      initialWrong={entry.wentWrong}
                      initialImprove={entry.toImprove}
                      submitLabel="Update review"
                      onSave={(values) => handleUpdate(entry.week, values)}
                    />
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
