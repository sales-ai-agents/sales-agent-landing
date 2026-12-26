"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";

import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { TourCard } from "./tour-card";
import type { CardPosition } from "./tour-placement";
import { TOUR_ROUTE, tourSelector, useTourSteps } from "./tour-steps";
import { useScrollLock } from "./use-scroll-lock";
import { TOUR_Z_INDEX, useSnakeEngine } from "./use-snake-engine";
import { useTourKeyboard } from "./use-tour-keyboard";
import { useTourNavigation } from "./use-tour-navigation";
import { useTourPlacement } from "./use-tour-placement";

interface TourOverlayProps {
  accountId: number;
}

/** Stays mounted, rendering nothing, while closing: the engine lives until the snake is home. */
export const TourOverlay = ({ accountId }: TourOverlayProps) => {
  const steps = useTourSteps();
  const status = useOnboardingStore((state) => state.status);
  const stepIndex = useOnboardingStore((state) => state.stepIndex);
  const goToStep = useOnboardingStore((state) => state.goToStep);
  const finish = useOnboardingStore((state) => state.finish);
  const settle = useOnboardingStore((state) => state.settle);
  const pathname = usePathname();
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const cardPosition = useRef<CardPosition>({ left: 0, top: 0 });
  const engine = useSnakeEngine({ card: cardRef, next: nextRef, cardPosition });
  const isRunning = status === "running";
  const step = steps[stepIndex];

  const close = (): void => {
    finish(accountId);
    if (pathname !== TOUR_ROUTE) router.push(TOUR_ROUTE, { scroll: false });
    document.querySelector<HTMLElement>(tourSelector("help"))?.focus({ preventScroll: true });
    const snake = engine.current;
    if (snake) snake.end(settle);
    else settle();
  };

  const advance = (): void => {
    if (stepIndex < steps.length - 1) goToStep(stepIndex + 1);
    else close();
  };

  const handleBack = (): void => {
    if (stepIndex > 0) goToStep(stepIndex - 1);
  };

  const handleNext = (): void => {
    if (!engine.current?.shoo(advance)) advance();
  };

  useScrollLock(isRunning);
  useTourNavigation(isRunning, step);
  useTourKeyboard(isRunning, cardRef, close);
  useTourPlacement({
    active: isRunning,
    step,
    stepIndex,
    pathname,
    card: cardRef,
    ring: ringRef,
    dim: dimRef,
    next: nextRef,
    cardPosition,
    engine,
  });

  if (!isRunning) return null;

  return createPortal(
    <>
      <div
        ref={dimRef}
        className="fixed inset-0 bg-[rgb(11_13_18/0.45)] data-spotlight:bg-transparent"
        style={{ zIndex: TOUR_Z_INDEX }}
      />
      <div
        ref={ringRef}
        className="pointer-events-none fixed hidden rounded-2xl shadow-[0_0_0_3px_white,0_0_0_6px_var(--color-primary),0_0_0_200vmax_rgb(11_13_18/0.45)] transition-all duration-550 ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none"
        style={{ zIndex: TOUR_Z_INDEX + 1 }}
      />
      <TourCard
        ref={cardRef}
        step={step}
        stepIndex={stepIndex}
        total={steps.length}
        nextRef={nextRef}
        onBack={handleBack}
        onNext={handleNext}
        onSkip={close}
        style={{ zIndex: TOUR_Z_INDEX + 2 }}
      />
    </>,
    document.body
  );
};
