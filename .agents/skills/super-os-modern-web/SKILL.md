---
name: super-os-modern-web
description: Mandatory Google web standards (Modern Web Guidance) workflow for all Super OS frontend HTML, CSS, and client-side JS work. Use before writing, updating, or auditing any UI code.
---

# Super OS Modern Web Standards

## Default rule

Always run the `modern-web-guidance` skill **first** before writing, updating, or auditing any frontend HTML, CSS, or client-side JS in `super-os`:

```bash
npx -y modern-web-guidance@latest search "<2-5 word capability query>"
npx -y modern-web-guidance@latest retrieve "<guide-id>"
```

## Key patterns applied in this repo

- **Dialogs & sheets:** Use native `<dialog>` with `showModal()`, `closedby="any"` plus a light-dismiss click fallback for browsers without `closedBy` support, and top-layer exit transition fallback when `overlay` / `transition-behavior: allow-discrete` are unsupported.
- **Toasts:** Use `popover="manual"` on the stack container (so toasts stay sized to the stack rather than stretching across the viewport top layer), `role="region"` with `aria-label="Notifications"`, `ariaNotify()` with a pre-populated `aria-live` fallback, keyboard-focusable dismiss controls, and focus restoration on manual dismiss.
- **Animations:** Use `@starting-style` for entry animations, GPU-friendly properties (`opacity`, `transform`), and `@media (prefers-reduced-motion: reduce)` guards.
- **Accessibility:** Maintain keyboard navigation, `:focus-visible` outlines, WCAG contrast, reflow, and proper ARIA live-region semantics.
