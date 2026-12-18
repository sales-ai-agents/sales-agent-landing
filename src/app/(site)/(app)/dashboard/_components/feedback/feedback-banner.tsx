"use client";

import { useState } from "react";

import { useFeedbackBannerStore } from "@/lib/stores/feedback-banner-store";
import { useCustdevBanner } from "@dashboard/hooks";
import { FeedbackPromoBanner } from "./feedback-promo-banner";
import { FeedbackReviewBanner } from "./feedback-review-banner";
import { FeedbackSurveyDialog } from "./feedback-survey-dialog";

export const FeedbackBanner = () => {
  const { data: custdev } = useCustdevBanner();
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);
  const isReviewClosed = useFeedbackBannerStore((state) => state.isReviewClosed);
  const closeReview = useFeedbackBannerStore((state) => state.closeReview);

  if (!custdev) return null;

  const { survey, status } = custdev;
  const isReviewVisible = status === "review" && !isReviewClosed;

  return (
    <>
      {custdev.show && (
        <FeedbackPromoBanner
          bonusMinutes={survey.bonus_minutes}
          onLeaveFeedback={() => setIsSurveyOpen(true)}
        />
      )}
      {isReviewVisible && (
        <FeedbackReviewBanner
          bonusMinutes={survey.bonus_minutes}
          reviewDays={survey.review_days}
          onClose={closeReview}
        />
      )}
      <FeedbackSurveyDialog
        open={isSurveyOpen}
        onOpenChange={setIsSurveyOpen}
        survey={survey}
        nextStep={custdev.next_step}
        savedAnswers={custdev.answers}
      />
    </>
  );
};
