---
name: super-os-ui
description: Conventions for building UI in Super OS using @super-os/ui (packages/ui), tokens.css, Lucide icons, the stacked toast deck, and zero-shift form errors. Use whenever creating or editing frontend components or apps.
---

# Super OS UI

## Default source of UI

- `@super-os/ui` (`packages/ui`) is the default source for all shared UI elements, charts, icons, and design tokens (`packages/ui/src/styles/tokens.css`).
- Reuse or extend `@super-os/ui` before creating app-local equivalents.
- Showcase new shared components, charts, and icons in `apps/design`.

## Aesthetic DNA

- Synthesized from **Super Finance** (Apple Fitness style: true-black OLED dark mode, Activity rings, tabular numerals, `18px` grouped cards, Move/Exercise/Stand colors) and **Super Task** (Apple Notes style: amber accent, chat bubbles, collapsible folders, circular checks, `14px` compact cards).
- Use CSS custom properties from `tokens.css` (`--so-bg`, `--so-card`, `--so-field`, `--so-text`, `--so-text-secondary`, `--so-accent`, `--so-move`, `--so-exercise`, `--so-stand`, `--so-warn`, `--so-danger`, `--so-duration-fast`, `--so-ease`).

## Icons

- Use `lucide-react` (ISC license, no attribution required).
- Wrap and export shared icons from `packages/ui/src/components/Icons.tsx` and `packages/ui/src/index.ts`.
- Keep `IconsShowcase.tsx` in `apps/design` updated with every exported icon.
- Avoid emojis for UI chrome or attribution-required icon sets (e.g. Flaticon free tier).

## Toast notifications

- Rendered via `ToastProvider` + `useToast()` using `popover="manual"` on `.so-toast-stack`.
- Positioned **top center** (`inset-block-start: max(1rem, env(safe-area-inset-top, 0px))`, centered horizontally).
- **Borderless** (`border: 0;`, including danger tone); separated by `--so-card` + soft shadow.
- **One-line** compact default row (icon, single-line ellipsized title, chevron toggle when `description` exists, close button).
- **Overlapping card deck** (iOS/macOS style): older toasts peek downward behind the newest (`translateY` + subtle `scale` down).
- **Hover or focus-within** fans the deck out downward into a vertical list and pauses auto-dismiss timers.
- Chevron flips down when collapsed (details expand downward) and up when expanded.

## Forms & reserved error space

- Reserve vertical space for field errors and alert slots upfront so elements never jump when validation messages appear or clear.
- Keep `aria-invalid`, `aria-describedby`, and `role="alert"` / `role="status"` intact when reserving space.

## Motion

- Respect `@media (prefers-reduced-motion: reduce)` for every transition and keyframe animation.

## Component size

- Keep React component files around **150–300 lines** max. Split subcomponents or hooks into sibling files once a file mixes concerns or grows past ~250–300 lines.
