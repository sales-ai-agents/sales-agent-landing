"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

const FOCUSABLE = "button:not(:disabled)";

export function useTourKeyboard(
  active: boolean,
  card: RefObject<HTMLElement | null>,
  onEscape: () => void
): void {
  const escape = useEffectEvent(onEscape);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        escape();
        return;
      }
      if (event.key !== "Tab") return;
      const controls = [...(card.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
      if (!controls.length) return;
      event.preventDefault();
      const current = controls.findIndex((control) => control === document.activeElement);
      const step = event.shiftKey ? -1 : 1;
      const fallback = event.shiftKey ? controls.length - 1 : 0;
      const nextIndex =
        current < 0 ? fallback : (current + step + controls.length) % controls.length;
      controls[nextIndex].focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active, card]);
}
