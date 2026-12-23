import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import {
  FEEDBACK_STAGES,
  resolveFeedbackStepState,
  type FeedbackPromoStage,
  type FeedbackStepState,
} from "@dashboard/feedback-banner";

interface FeedbackBannerStepsProps {
  stage: FeedbackPromoStage;
}

interface StepDotProps {
  state: FeedbackStepState;
  position: number;
}

const StepDot = ({ state, position }: StepDotProps) => (
  <span
    aria-hidden="true"
    className={cn(
      "grid size-5.5 shrink-0 place-items-center rounded-full text-xs font-semibold",
      state === "upcoming"
        ? "bg-primary-foreground/20 text-primary-foreground"
        : "bg-primary-foreground text-primary"
    )}
  >
    {state === "done" ? <Check className="size-3" strokeWidth={3} /> : position}
  </span>
);

export const FeedbackBannerSteps = ({ stage }: FeedbackBannerStepsProps) => {
  const t = useTranslations("feedback.promo");

  return (
    <ol className="flex flex-col items-start gap-1.5 pt-1.5 sm:flex-row sm:flex-wrap">
      {FEEDBACK_STAGES.map((stepStage, index) => {
        const state = resolveFeedbackStepState(stepStage, stage);

        return (
          <li
            key={stepStage}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "text-primary-foreground flex items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[13px]",
              state === "current"
                ? "bg-primary-foreground/25 font-semibold"
                : "bg-primary-foreground/15",
              state === "upcoming" && "opacity-75"
            )}
          >
            <StepDot state={state} position={index + 1} />
            {t(`steps.${stepStage}`)}
            {state === "done" && <span className="sr-only">{t("stepDone")}</span>}
          </li>
        );
      })}
    </ol>
  );
};
