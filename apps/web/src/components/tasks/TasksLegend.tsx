import { CheckIcon, ChevronIcon, CloseIcon } from "@super-os/ui";

export function TasksLegend() {
  return (
    <footer className="tasks-legend so-secondary">
      <span className="tasks-meta-icon">
        <span className="tasks-legend-circle">
          <CheckIcon size={13} />
        </span>
        task
      </span>
      <span className="tasks-meta-icon">
        <span className="tasks-legend-circle">
          <svg
            width={13}
            height={13}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </span>
        event
      </span>
      <span className="tasks-meta-icon">
        <span className="tasks-legend-circle">
          <svg
            width={13}
            height={13}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6M8 13h8M8 17h5" />
          </svg>
        </span>
        note
      </span>
      <span className="tasks-meta-icon">
        <span className="tasks-legend-circle">
          <ChevronIcon size={14} />
        </span>
        migrate
      </span>
      <span className="tasks-meta-icon">
        <span className="tasks-legend-circle">
          <svg
            width={14}
            height={14}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </span>
        schedule
      </span>
      <span className="tasks-meta-icon">
        <span className="tasks-legend-circle">
          <CloseIcon size={14} />
        </span>
        drop
      </span>
    </footer>
  );
}
