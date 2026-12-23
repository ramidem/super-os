"use client";

import { CheckboxGroupCard } from "./CheckboxGroupCard";
import { FeedbackNotesFormCard } from "./FeedbackNotesFormCard";
import { FeedbackProfileFormCard } from "./FeedbackProfileFormCard";
import { ServerErrorCard } from "./ServerErrorCard";
import { ToastShowcaseCard } from "./ToastShowcaseCard";

export function FeedbackShowcase() {
  return (
    <div className="design-grid">
      <ToastShowcaseCard />

      <div className="design-grid-2">
        <FeedbackProfileFormCard />
        <FeedbackNotesFormCard />
      </div>

      <div className="design-grid-2">
        <CheckboxGroupCard />
        <ServerErrorCard />
      </div>
    </div>
  );
}
