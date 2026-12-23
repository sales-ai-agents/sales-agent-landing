"use client";

import { useEffect, type RefObject } from "react";

import type { SnakeEngine } from "./snake/types";
import { findTarget, placeCard, targetPresence, type CardPosition } from "./tour-placement";
import type { TourStep } from "./tour-steps";

/** After a route change the target renders late; past this the card is centered instead. */
const TARGET_TIMEOUT_MS = 1500;
const RELAYOUT_DELAY_MS = 150;
const RING_PADDING = 6;

interface TourPlacementOptions {
  active: boolean;
  step: TourStep;
  stepIndex: number;
  pathname: string;
  card: RefObject<HTMLDivElement | null>;
  ring: RefObject<HTMLDivElement | null>;
  dim: RefObject<HTMLDivElement | null>;
  next: RefObject<HTMLButtonElement | null>;
  cardPosition: RefObject<CardPosition>;
  engine: RefObject<SnakeEngine | null>;
}

function highlight(ring: HTMLElement, dim: HTMLElement, target: DOMRect | null): void {
  dim.toggleAttribute("data-spotlight", Boolean(target));
  ring.style.display = target ? "block" : "none";
  if (!target) return;
  Object.assign(ring.style, {
    left: `${target.left - RING_PADDING}px`,
    top: `${target.top - RING_PADDING}px`,
    width: `${target.width + RING_PADDING * 2}px`,
    height: `${target.height + RING_PADDING * 2}px`,
  });
}

/** The first placement must not glide in from the corner; the reflow commits it untransitioned. */
function moveCard(card: HTMLElement, position: CardPosition, instant: boolean): void {
  if (instant) card.style.transition = "none";
  card.style.left = `${position.left}px`;
  card.style.top = `${position.top}px`;
  if (!instant) return;
  card.getBoundingClientRect();
  card.style.transition = "";
}

export function useTourPlacement({
  active,
  step,
  stepIndex,
  pathname,
  card,
  ring,
  dim,
  next,
  cardPosition,
  engine,
}: TourPlacementOptions): void {
  useEffect(() => {
    const cardElement = card.current;
    const ringElement = ring.current;
    const dimElement = dim.current;
    if (!active || !cardElement || !ringElement || !dimElement) return;
    next.current?.getAnimations().forEach((animation) => animation.cancel());

    const place = (): void => {
      const snake = engine.current;
      const placement = placeCard(cardElement, step, {
        withSnake: Boolean(snake),
        stage: stepIndex === 0,
      });
      moveCard(cardElement, placement, !cardElement.style.left);
      cardPosition.current = { left: placement.left, top: placement.top };
      highlight(ringElement, dimElement, placement.target);
      snake?.show({
        target: placement.target ?? {
          left: placement.left,
          top: placement.top,
          width: cardElement.offsetWidth,
          height: cardElement.offsetHeight,
        },
        scene: step.snake,
        mood: step.mood,
        stepIndex,
        hasTarget: Boolean(placement.target),
      });
      snake?.setBelowCard(placement.covers);
    };

    let frame = 0;
    let relayout: ReturnType<typeof setTimeout> | undefined;
    const scheduleRelayout = (): void => {
      clearTimeout(relayout);
      relayout = setTimeout(place, RELAYOUT_DELAY_MS);
    };
    const observer = new ResizeObserver(scheduleRelayout);
    const startedAt = performance.now();
    const waitForTarget = (): void => {
      const isMissing = step.target && targetPresence(step.target) === "missing";
      if (isMissing && performance.now() - startedAt < TARGET_TIMEOUT_MS) {
        frame = requestAnimationFrame(waitForTarget);
        return;
      }
      place();
      observer.observe(document.body);
      observer.observe(cardElement);
      const target = findTarget(step.target);
      if (target) observer.observe(target);
      next.current?.focus({ preventScroll: true });
    };
    frame = requestAnimationFrame(waitForTarget);
    window.addEventListener("resize", scheduleRelayout);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(relayout);
      observer.disconnect();
      window.removeEventListener("resize", scheduleRelayout);
    };
  }, [active, step, stepIndex, pathname, card, ring, dim, next, cardPosition, engine]);
}
