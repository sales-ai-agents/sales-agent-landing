import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";
import { FEEDBACK_STAGE_CONTENT, type FeedbackPromoStage } from "@dashboard/feedback-banner";

interface FeedbackBannerCtaProps {
  stage: FeedbackPromoStage;
  onLeaveFeedback: () => void;
}

const CTA_CLASS_NAME =
  "bg-primary-foreground text-primary hover:bg-primary-foreground/90 h-11.5 w-full px-5 text-sm font-semibold shadow-none lg:w-auto";

export const FeedbackBannerCta = ({ stage, onLeaveFeedback }: FeedbackBannerCtaProps) => {
  const { ctaLabel, ctaHref } = FEEDBACK_STAGE_CONTENT[stage];
  const content = (
    <>
      {ctaLabel}
      <ArrowRight aria-hidden="true" />
    </>
  );

  if (ctaHref) {
    return (
      <Link href={ctaHref} className={cn(buttonVariants(), CTA_CLASS_NAME)}>
        {content}
      </Link>
    );
  }

  return (
    <Button type="button" onClick={onLeaveFeedback} className={CTA_CLASS_NAME}>
      {content}
    </Button>
  );
};
