import { useEffect } from "react";

const SEEN_KEY = "super-os:goal-ring-hint";
const DELAY_MS = 2000;
const REPEAT_MS = 3 * 24 * 60 * 60 * 1000;
const TAPPED = "tapped";

function isFullyVisible(element: Element) {
  const { top, bottom } = element.getBoundingClientRect();
  return top >= 0 && bottom <= window.innerHeight;
}

function isDue() {
  const seen = localStorage.getItem(SEEN_KEY);
  return seen !== TAPPED && Date.now() - Number(seen) >= REPEAT_MS;
}

/** Opens the tip of the first goal on screen every few days, until the user taps a ring. */
export function useRingHint(ready: boolean) {
  useEffect(() => {
    if (!ready || !isDue()) return;
    const onClick = (event: MouseEvent) => {
      // The hint's own click() is untrusted, so only a real tap ends the reminders.
      if (
        event.isTrusted &&
        event.target instanceof Element &&
        event.target.closest(".goal-ring")
      ) {
        localStorage.setItem(SEEN_KEY, TAPPED);
      }
    };
    document.addEventListener("click", onClick);
    const timer = window.setTimeout(() => {
      if (!isDue()) return;
      if (document.querySelector("dialog[open], :popover-open")) return;
      const ring = [...document.querySelectorAll<HTMLButtonElement>(".goal-ring")].find(
        isFullyVisible,
      );
      // click() keeps the button as the popover's anchor, which showPopover() would not.
      if (!ring) return;
      localStorage.setItem(SEEN_KEY, String(Date.now()));
      ring.click();
    }, DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", onClick);
    };
  }, [ready]);
}
