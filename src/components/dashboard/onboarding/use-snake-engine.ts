"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useTranslations } from "next-intl";

import { SNAKE_HOME_SELECTOR } from "./logo-geometry";
import { createSnakeEngine } from "./snake/engine";
import type { Rect } from "./snake/geometry";
import type { SnakeEngine, SnakeReactions } from "./snake/types";
import type { CardPosition } from "./tour-placement";

export const TOUR_Z_INDEX = 1000;

const EMPTY_RECT: Rect = { left: 0, top: 0, width: 0, height: 0 };

const NUDGE_EASING = "cubic-bezier(.3,.7,.3,1)";
const NUDGE_KEYFRAMES: Keyframe[] = [
  { transform: "none", boxShadow: "0 0 0 0 rgb(0 91 255 / 0.5)", easing: NUDGE_EASING },
  { transform: "translateX(-3px) rotate(-1.5deg)", offset: 0.25, easing: NUDGE_EASING },
  {
    transform: "translateX(4px) rotate(1.5deg)",
    boxShadow: "0 0 0 10px rgb(0 91 255 / 0)",
    offset: 0.5,
    easing: NUDGE_EASING,
  },
  { transform: "none", boxShadow: "0 0 0 0 rgb(0 91 255 / 0.5)" },
];
const NUDGE_TIMING: KeyframeAnimationOptions = { duration: 950, iterations: 2 };

const JOLT_KEYFRAMES: Keyframe[] = [
  { transform: "none", easing: "ease-out" },
  { transform: "translateY(3px) scale(.95)", offset: 0.2, easing: "ease-out" },
  { transform: "translateY(-4px) rotate(-3deg)", offset: 0.45, easing: "ease-out" },
  { transform: "rotate(2deg)", offset: 0.7, easing: "ease-out" },
  { transform: "none" },
];
const JOLT_TIMING: KeyframeAnimationOptions = { duration: 420 };

interface SnakeEngineRefs {
  card: RefObject<HTMLDivElement | null>;
  next: RefObject<HTMLButtonElement | null>;
  /** Where the card is going; it glides there, so its current box is not enough. */
  cardPosition: RefObject<CardPosition>;
}

export const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** next/font hashes family names, so the canvas needs the resolved one. */
const headingFontFamily = (): string => {
  const family = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-geologica")
    .trim();
  return family ? `${family}, system-ui, sans-serif` : "system-ui, sans-serif";
};

export function useSnakeEngine({
  card,
  next,
  cardPosition,
}: SnakeEngineRefs): RefObject<SnakeEngine | null> {
  const t = useTranslations("onboarding.snake");
  const engine = useRef<SnakeEngine | null>(null);
  const label = t("label");
  const reactions = useMemo<SnakeReactions>(
    () => ({
      hiss: t("reactions.hiss"),
      hide: t("reactions.hide"),
      escape: t("reactions.escape"),
      back: t("reactions.back"),
      pet: t("reactions.pet"),
      wake: t("reactions.wake"),
      startled: t("reactions.startled"),
    }),
    [t]
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const getCardRect = (): Rect => {
      const element = card.current;
      if (!element) return EMPTY_RECT;
      return { ...cardPosition.current, width: element.offsetWidth, height: element.offsetHeight };
    };
    const getNextRect = (): Rect => {
      const cardElement = card.current;
      const button = next.current;
      if (!cardElement || !button) return EMPTY_RECT;
      const cardBox = cardElement.getBoundingClientRect();
      const buttonBox = button.getBoundingClientRect();
      return {
        left: cardPosition.current.left + buttonBox.left - cardBox.left,
        top: cardPosition.current.top + buttonBox.top - cardBox.top,
        width: buttonBox.width,
        height: buttonBox.height,
      };
    };
    const instance = createSnakeEngine({
      getCardRect,
      getNextRect,
      getHome: () => document.querySelector<SVGSVGElement>(SNAKE_HOME_SELECTOR),
      onNudge: () => next.current?.animate(NUDGE_KEYFRAMES, NUDGE_TIMING),
      onJolt: () => next.current?.animate(JOLT_KEYFRAMES, JOLT_TIMING),
      onPressNext: () => next.current?.click(),
      reactions,
      label,
      fontFamily: headingFontFamily(),
      zIndex: TOUR_Z_INDEX,
      sound: true,
    });
    engine.current = instance;
    return () => {
      instance.destroy();
      engine.current = null;
    };
  }, [card, next, cardPosition, reactions, label]);

  return engine;
}
