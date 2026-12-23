"use client";

import { useState } from "react";
import { SegmentedNav } from "@super-os/ui";
import { AppShellHeader } from "../layout/AppShellHeader";
import { ChartsShowcase } from "./ChartsShowcase";
import { DesignHeroSection, type RingPreset } from "./DesignHeroSection";
import { INITIAL_TASKS, TABS, type DemoTask, type TabId } from "./designTokens";
import { DesignButtonsSection, DesignColorsSection } from "./DesignTokensSection";
import { ExtendedComponentsShowcase } from "./ExtendedComponentsShowcase";
import { FeedbackShowcase } from "./FeedbackShowcase";
import { IconsShowcase } from "./IconsShowcase";
import { TasksShowcaseSection } from "./TasksShowcaseSection";

export function DesignShowcase() {
  const [tab, setTab] = useState<TabId>("overview");
  const [ringPreset, setRingPreset] = useState<RingPreset>("balanced");
  const [tasks, setTasks] = useState<DemoTask[]>(INITIAL_TASKS);

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const addTask = (title: string) => {
    setTasks((prev) => [
      { id: `t-${Date.now()}`, title, folder: "Inbox", priority: "P2", done: false },
      ...prev,
    ]);
  };

  const showFinance = tab === "overview" || tab === "finance";
  const showColors = tab === "overview" || tab === "colors";
  const showComponents = tab === "overview" || tab === "components";
  const showFeedback = tab === "overview" || tab === "feedback";
  const showTasks = tab === "overview" || tab === "tasks";

  return (
    <main className="so-main">
      <AppShellHeader currentId="design" statusPill="14 icons · 4 charts" />

      <div className="row-wrap" style={{ marginBottom: "1.25rem" }}>
        <SegmentedNav options={TABS} value={tab} onChange={setTab} ariaLabel="Design sections" />
      </div>

      <div className="design-grid so-enter" key={tab}>
        {showFinance && (
          <DesignHeroSection
            ringPreset={ringPreset}
            onSelectPreset={setRingPreset}
            openTaskCount={tasks.filter((t) => !t.done).length}
          />
        )}

        {showColors && <DesignColorsSection />}

        {showComponents && (
          <>
            <DesignButtonsSection />
            <ExtendedComponentsShowcase />
            <IconsShowcase />
            <ChartsShowcase />
          </>
        )}

        {showFeedback && <FeedbackShowcase />}

        {showTasks && <TasksShowcaseSection tasks={tasks} onToggle={toggleTask} onAdd={addTask} />}
      </div>
    </main>
  );
}
