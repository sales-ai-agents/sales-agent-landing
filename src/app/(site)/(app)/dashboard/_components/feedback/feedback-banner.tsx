"use client";

import { useState } from "react";

import { useCustdevBanner } from "@dashboard/hooks";
import { FeedbackPromoBanner } from "./feedback-promo-banner";
import { FeedbackReviewBanner } from "./feedback-review-banner";
import { FeedbackSurveyDialog } from "./feedback-survey-dialog";

export const FeedbackBanner = () => {
  const { data: custdev } = useCustdevBanner();
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isReviewClosed, setIsReviewClosed] = useState(false);

  const isPromoVisible = !isSubmitted && custdev?.show === true;
  const isReviewVisible = isSubmitted && !isReviewClosed;

  return (
    <>
      {isPromoVisible && <FeedbackPromoBanner onLeaveFeedback={() => setIsSurveyOpen(true)} />}
      {isReviewVisible && <FeedbackReviewBanner onClose={() => setIsReviewClosed(true)} />}
      <FeedbackSurveyDialog
        open={isSurveyOpen}
        onOpenChange={setIsSurveyOpen}
        onSubmitted={() => setIsSubmitted(true)}
      />
    </>
  );
};
