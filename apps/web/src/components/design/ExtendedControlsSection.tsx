"use client";

import { useState } from "react";
import {
  Avatar,
  Card,
  InputField,
  ListGroup,
  ListRow,
  SelectField,
  TextAreaField,
  Toggle,
} from "@super-os/ui";

export function ExtendedControlsSection() {
  const [darkAlerts, setDarkAlerts] = useState(true);
  const [autoSync, setAutoSync] = useState(false);
  const [focusLock, setFocusLock] = useState(true);
  const [driver, setDriver] = useState("firebase");

  return (
    <section>
      <h2 className="so-heading-section">Form Fields &amp; Toggles</h2>
      <div className="design-grid-2">
        <Card className="stack-sm">
          <InputField
            id="demo-project"
            label="Project Name"
            defaultValue="super-os"
            hint="Shared across all Nx apps via @super-os/ui."
          />
          <SelectField
            id="demo-driver"
            label="Database Driver"
            value={driver}
            onChange={(e) => setDriver(e.target.value)}
            options={[
              { value: "firebase", label: "Firebase Firestore" },
              { value: "memory", label: "In-Memory Adapter" },
            ]}
          />
          <TextAreaField
            id="demo-note"
            label="Quick Note"
            placeholder="Write a short note..."
            hint={
              driver === "memory"
                ? "Memory mode resets data on restart."
                : "Persisted via Firestore."
            }
          />
        </Card>

        <ListGroup>
          <ListRow
            leading={<Avatar label="A" tone="stand" />}
            title="Push Alerts"
            subtitle="Notify on important milestones"
            trailing={
              <Toggle
                checked={darkAlerts}
                onChange={setDarkAlerts}
                label="Toggle push alerts"
                tone="exercise"
              />
            }
          />
          <ListRow
            leading={<Avatar label="S" tone="accent" />}
            title="Auto Sync"
            subtitle="Sync local changes in background"
            trailing={
              <Toggle
                checked={autoSync}
                onChange={setAutoSync}
                label="Toggle auto sync"
                tone="accent"
              />
            }
          />
          <ListRow
            leading={<Avatar label="F" tone="purple" />}
            title="Focus Lock"
            subtitle="Keep only P0–P1 visible"
            trailing={
              <Toggle
                checked={focusLock}
                onChange={setFocusLock}
                label="Toggle focus lock"
                tone="stand"
              />
            }
          />
        </ListGroup>
      </div>
    </section>
  );
}
