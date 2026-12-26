import { useId, type ComponentProps, type RefObject } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo-mark";
import type { TourStep } from "./tour-steps";
import { WelcomePoints } from "./welcome-points";

interface TourCardProps extends ComponentProps<"div"> {
  step: TourStep;
  stepIndex: number;
  total: number;
  nextRef: RefObject<HTMLButtonElement | null>;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
}

/** `left`/`top` are set imperatively by `useTourPlacement`, never through props. */
export const TourCard = ({
  step,
  stepIndex,
  total,
  nextRef,
  onBack,
  onNext,
  onSkip,
  className,
  ...props
}: TourCardProps) => {
  const t = useTranslations("onboarding.card");
  const tActions = useTranslations("common.actions");
  const titleId = useId();
  const textId = useId();
  const isLast = stepIndex === total - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={textId}
      className={cn(
        "fixed top-0 left-0 w-[min(340px,calc(100vw-24px))] transition-[left,top] duration-550 ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none",
        step.intro && "w-[min(380px,calc(100vw-24px))]",
        className
      )}
      {...props}
    >
      <div className="bg-card text-card-foreground animate-tour-card-in grid gap-2.5 rounded-3xl px-5 pt-7.5 pb-4.5 shadow-[0_30px_60px_-24px_rgb(11_13_18/0.45)] motion-reduce:animate-none">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-9" />
          <span className="caption text-primary">
            {t("progress", { current: stepIndex + 1, total })}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground ml-auto"
            aria-label={t("skip")}
            onClick={onSkip}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
        <div aria-live="polite" aria-atomic="true" className="grid gap-2.5">
          <h2 id={titleId} className="font-heading text-xl leading-tight">
            {step.title}
          </h2>
          <p id={textId} className="text-muted-foreground text-sm leading-normal">
            {step.text}
          </p>
        </div>
        {step.intro && <WelcomePoints />}
        {step.chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {step.chips.map((chip) => (
              <Badge key={chip} variant="secondary">
                {chip}
              </Badge>
            ))}
          </div>
        )}
        <div className="mt-1 flex items-center gap-2 border-t pt-3">
          {stepIndex > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={onBack}>
              {tActions("back")}
            </Button>
          )}
          <Button ref={nextRef} type="button" size="sm" className="ml-auto" onClick={onNext}>
            {isLast ? tActions("done") : tActions("next")}
          </Button>
        </div>
      </div>
    </div>
  );
};
