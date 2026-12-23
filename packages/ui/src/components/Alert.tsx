import React from "react";
import { AccentIcon, DangerIcon, InfoIcon, SuccessIcon, WarnIcon } from "./Icons";

export type AlertTone = "info" | "success" | "warn" | "danger" | "accent";

const TONE_ICON: Record<AlertTone, React.ReactNode> = {
  info: <InfoIcon size={16} />,
  success: <SuccessIcon size={16} />,
  warn: <WarnIcon size={16} />,
  danger: <DangerIcon size={16} />,
  accent: <AccentIcon size={16} />,
};

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  icon?: React.ReactNode;
  /** Opt-in live region role for dynamic alerts only; leave unset for static banners. */
  role?: "status" | "alert";
  children: React.ReactNode;
}

export function Alert({ tone = "info", title, icon, role, children }: AlertProps) {
  const resolvedIcon = icon === undefined ? TONE_ICON[tone] : icon;
  return (
    <div className={`so-alert so-alert-${tone}`} role={role}>
      {resolvedIcon && (
        <span className="so-alert-icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}
      <div className="so-alert-body">
        {title && <span className="so-alert-title">{title}</span>}
        <span>{children}</span>
      </div>
    </div>
  );
}
