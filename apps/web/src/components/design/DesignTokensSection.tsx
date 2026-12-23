"use client";

import { Button, Card, Pill } from "@super-os/ui";
import { ACCENT_TOKENS, SURFACE_TOKENS } from "./designTokens";

export function DesignColorsSection() {
  return (
    <section>
      <h2 className="so-heading-section">Color Tokens</h2>
      <div className="design-grid-3" style={{ marginBottom: "0.75rem" }}>
        {SURFACE_TOKENS.map((item) => (
          <div className="swatch" key={item.token}>
            <span className="swatch-chip" style={{ background: `var(${item.token})` }} />
            <div className="swatch-meta">
              <span className="swatch-name">{item.name}</span>
              <span className="swatch-token so-mono">{item.token}</span>
              <span className="swatch-token so-mono">
                {item.light} / {item.dark}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="design-grid-3">
        {ACCENT_TOKENS.map((item) => (
          <div className="swatch" key={item.token}>
            <span className="swatch-chip" style={{ background: `var(${item.token})` }} />
            <div className="swatch-meta">
              <span className="swatch-name">{item.name}</span>
              <span className="swatch-token so-mono">{item.token}</span>
              <span className="swatch-token">{item.note}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DesignButtonsSection() {
  return (
    <section>
      <h2 className="so-heading-section">Buttons, Pills &amp; Typography</h2>
      <div className="design-grid-2">
        <Card className="stack-sm">
          <div className="so-stat-label">Flat Pill Buttons</div>
          <div className="row-wrap">
            <Button variant="accent">Accent</Button>
            <Button variant="tint">Tint</Button>
            <Button variant="exercise">Positive</Button>
            <Button variant="move">Critical</Button>
            <Button variant="stand">Focus</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="soft">Soft</Button>
          </div>

          <div className="so-stat-label" style={{ marginTop: "0.5rem" }}>
            Status Pills
          </div>
          <div className="row-wrap">
            <Pill tone="move">Critical</Pill>
            <Pill tone="warn">Due Soon</Pill>
            <Pill tone="purple">Avalanche</Pill>
            <Pill tone="stand">Normal</Pill>
            <Pill tone="exercise">Paid</Pill>
            <Pill tone="accent">P1 Focus</Pill>
            <Pill tone="danger">Blocked</Pill>
            <Pill tone="muted">Muted</Pill>
          </div>
        </Card>

        <Card className="stack-sm">
          <div className="so-stat-label">Typography &amp; Tabular Numerals</div>
          <div style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
            SF Pro Display −0.02em
          </div>
          <div className="so-secondary">
            Grouped borderless cards with inset hairlines, 18px finance cards, and 14px compact
            notes cards.
          </div>
          <div className="so-stat-grid" style={{ marginTop: "0.25rem" }}>
            <div>
              <div className="so-stat-label">Tabular Amount</div>
              <div className="so-stat-val">1,248,500.00</div>
            </div>
            <div>
              <div className="so-stat-label">Rounded Input</div>
              <input
                className="so-input"
                placeholder="12px radius field"
                aria-label="Example rounded input"
              />
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
