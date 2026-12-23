"use client";

import type { ComponentProps } from "react";

import { Button } from "@/components/ui";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo-mark";
import { TOUR_LAST_STEP_INDEX } from "./tour-steps";

interface HelpButtonProps extends Omit<ComponentProps<typeof Button>, "children"> {
  label: string;
}

const LABEL_SHOWN =
  "group-hover/button:mr-2 group-hover/button:ml-1.5 group-hover/button:max-w-55 group-hover/button:opacity-100 " +
  "group-focus-visible/button:mr-2 group-focus-visible/button:ml-1.5 group-focus-visible/button:max-w-55 group-focus-visible/button:opacity-100 " +
  "group-data-expanded/button:mr-2 group-data-expanded/button:ml-1.5 group-data-expanded/button:max-w-55 group-data-expanded/button:opacity-100";

/**
 * The label stays open from the last tour step until the snake has landed: toggling it moves the
 * mark the snake flies into.
 */
export const HelpButton = ({ label, className, ...props }: HelpButtonProps) => {
  const isTourHere = useOnboardingStore(
    (state) => state.status !== "idle" && state.stepIndex === TOUR_LAST_STEP_INDEX
  );

  return (
    <Button
      type="button"
      data-tour="help"
      data-expanded={isTourHere || undefined}
      className={cn(
        "hover:bg-primary fixed right-3.5 bottom-5 z-50 h-14.5 min-w-14.5 gap-0 px-2.25 shadow-[0_18px_40px_-14px_rgb(0_91_255/0.75),inset_0_1px_0_rgb(255_255_255/0.18)] sm:right-6 sm:bottom-8 sm:h-16 sm:min-w-16 sm:px-3",
        className
      )}
      {...props}
    >
      <LogoMark tile={false} snakeHome className="size-10" />
      <span
        className={cn(
          "max-w-0 overflow-hidden text-[15px] font-medium whitespace-nowrap opacity-0 [transition:max-width_.5s_cubic-bezier(.6,0,.2,1),opacity_.3s,margin_.5s_cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none",
          LABEL_SHOWN
        )}
      >
        {label}
      </span>
    </Button>
  );
};
