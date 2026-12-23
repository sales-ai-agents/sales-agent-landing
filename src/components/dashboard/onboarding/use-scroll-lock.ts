"use client";

import { useEffect } from "react";

/** `overflow: hidden` still allows the tour's `scrollBy`; the kept gutter avoids a layout shift. */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    const hasScrollbar = window.innerWidth > root.clientWidth;
    root.style.overflow = "hidden";
    if (hasScrollbar) root.style.scrollbarGutter = "stable";
    return () => {
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
    };
  }, [active]);
}
