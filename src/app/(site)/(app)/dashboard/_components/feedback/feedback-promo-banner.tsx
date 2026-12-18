"use client";

import { CUSTDEV_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import { pluralizeUk } from "@/lib/utils";
import {
  FEEDBACK_STAGE_CONTENT,
  formatBonusMinutes,
  resolveFeedbackStage,
} from "@dashboard/feedback-banner";
import { useAgents, useCallLogs, useDismissCustdev } from "@dashboard/hooks";
import { FeedbackBannerClose } from "./feedback-banner-close";
import { FeedbackBannerCta } from "./feedback-banner-cta";
import { FeedbackBannerSteps } from "./feedback-banner-steps";

const TITLE_ID = "feedback-promo-title";

interface FeedbackPromoBannerProps {
  bonusMinutes: number;
  onLeaveFeedback: () => void;
}

export const FeedbackPromoBanner = ({
  bonusMinutes,
  onLeaveFeedback,
}: FeedbackPromoBannerProps) => {
  const { data: agents } = useAgents();
  const { data: calls } = useCallLogs({ limit: 1 });
  const { mutate: dismiss } = useDismissCustdev();

  if (!agents || !calls) return null;

  const stage = resolveFeedbackStage({ hasAgent: agents.length > 0, hasCalls: calls.total > 0 });

  const handleDismiss = (): void => {
    dismiss(undefined, { onError: (error) => handleMutationError(error, CUSTDEV_ERROR_MESSAGES) });
  };

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="from-primary via-primary/90 to-primary/70 text-primary-foreground shadow-primary/30 relative flex flex-col gap-3.5 rounded-3xl bg-linear-to-br py-4.5 pr-5.5 pl-4.5 shadow-lg lg:flex-row lg:items-center lg:gap-5"
    >
      <div className="bg-primary-foreground/15 flex size-19 shrink-0 flex-col items-center justify-center rounded-[22px]">
        <span className="font-heading text-3xl leading-none font-semibold">+{bonusMinutes}</span>
        <span className="text-primary-foreground/85 text-[11px]">
          {pluralizeUk(bonusMinutes, ["хвилина", "хвилини", "хвилин"])}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pr-7 lg:pr-0">
        <h2 id={TITLE_ID} className="font-heading text-[22px] leading-tight">
          Отримайте {formatBonusMinutes(bonusMinutes)} за відгук про Calls4U
        </h2>
        <p className="text-primary-foreground/85 text-sm">
          {FEEDBACK_STAGE_CONTENT[stage].description}
        </p>
        <FeedbackBannerSteps stage={stage} />
      </div>
      <FeedbackBannerCta stage={stage} onLeaveFeedback={onLeaveFeedback} />
      <FeedbackBannerClose tone="inverse" onClick={handleDismiss} />
    </section>
  );
};
