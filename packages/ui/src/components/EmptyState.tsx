import React from "react";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="so-empty">
      {icon && (
        <div className="so-empty-icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <div className="so-empty-title">{title}</div>
      {description && <div className="so-empty-desc">{description}</div>}
      {action && <div style={{ marginTop: "0.4rem" }}>{action}</div>}
    </div>
  );
}
