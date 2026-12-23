"use client";

import { useTranslations } from "next-intl";

import { DialogDescription, DialogTitle } from "@/components/ui";
import type { CustdevAnswers, CustdevStepId, CustdevSurvey } from "@dashboard/types";
import { FeedbackSurveyFooter } from "./feedback-survey-footer";
import { FeedbackSurveyProgress } from "./feedback-survey-progress";
import { FeedbackSurveyStep } from "./feedback-survey-step";
import { FeedbackSurveySuccess } from "./feedback-survey-success";
import { useFeedbackSurvey } from "./use-feedback-survey";

interface FeedbackSurveyProps {
  survey: CustdevSurvey;
  nextStep: CustdevStepId | null;
  savedAnswers: CustdevAnswers;
  onClose: () => void;
}

export const FeedbackSurvey = ({
  survey,
  nextStep,
  savedAnswers,
  onClose,
}: FeedbackSurveyProps) => {
  const t = useTranslations("feedback.survey");
  const tActions = useTranslations("common.actions");
  const {
    step,
    value,
    final,
    isFirstStep,
    isSubmitting,
    canProceed,
    setValue,
    goBack,
    submitStep,
  } = useFeedbackSurvey({ survey, nextStep, savedAnswers });

  if (final) return <FeedbackSurveySuccess final={final} onClose={onClose} />;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (canProceed && !isSubmitting) void submitStep();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col px-5 py-5 sm:px-7 sm:py-6">
      <p className="caption text-muted-foreground">
        {t("progress", { current: step.number, total: step.total })}
      </p>
      <FeedbackSurveyProgress current={step.number - 1} total={step.total} />
      <DialogTitle className="text-xl sm:text-2xl">{step.title}</DialogTitle>
      {step.hint && <DialogDescription>{step.hint}</DialogDescription>}
      <div className="mt-4">
        <FeedbackSurveyStep step={step} value={value} onChange={setValue} />
      </div>
      <FeedbackSurveyFooter
        isFirstStep={isFirstStep}
        isSubmitting={isSubmitting}
        canProceed={canProceed}
        nextLabel={step.type === "text" ? step.submit_label : tActions("next")}
        onBack={goBack}
      />
    </form>
  );
};
