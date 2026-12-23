import React from "react";

export interface ChatBubbleProps {
  avatar: React.ReactNode;
  children: React.ReactNode;
}

export function ChatBubble({ avatar, children }: ChatBubbleProps) {
  return (
    <div className="so-message">
      <div className="so-avatar" aria-hidden="true">
        {avatar}
      </div>
      <p className="so-bubble">{children}</p>
    </div>
  );
}
