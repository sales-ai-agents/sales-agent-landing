"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { DialogDescription, DialogTitle } from "@/components/ui";
import { CUSTDEV_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import { useSubmitCustdev } from "@dashboard/hooks";
import {
  FEEDBACK_SURVEY_DEFAULTS,
  SURVEY_LAST_STEP,
  SURVEY_QUESTIONS,
  SURVEY_STEP_COUNT,
  feedbackSurveySchema,
  isSurveyStepValid,
  toSubmitCustdevParams,
  type FeedbackSurveyValues,
} from "@dashboard/feedback-survey";
import { FeedbackSurveyFooter } from "./feedback-survey-footer";
import { FeedbackSurveyProgress } from "./feedback-survey-progress";
import { FeedbackSurveyStep } from "./feedback-survey-step";
import { FeedbackSurveySuccess } from "./feedback-survey-success";

interface FeedbackSurveyProps {
  onSubmitted: () => void;
  onClose: () => void;
}

export const FeedbackSurvey = ({ onSubmitted, onClose }: FeedbackSurveyProps) => {
  const [step, setStep] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const { mutateAsync: submit, isPending } = useSubmitCustdev();
  const { handleSubmit, watch, setValue } = useForm<FeedbackSurveyValues>({
    resolver: zodResolver(feedbackSurveySchema),
    defaultValues: FEEDBACK_SURVEY_DEFAULTS,
  });

  const values = watch();
  const question = SURVEY_QUESTIONS[step];
  const isLastStep = step === SURVEY_LAST_STEP;

  const handleValid = async (data: FeedbackSurveyValues): Promise<void> => {
    try {
      await submit(toSubmitCustdevParams(data));
      onSubmitted();
      setIsDone(true);
    } catch (error) {
      handleMutationError(error, CUSTDEV_ERROR_MESSAGES);
    }
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (isLastStep) void handleSubmit(handleValid)(event);
  };

  if (isDone) return <FeedbackSurveySuccess onClose={onClose} />;

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col px-5 py-5 sm:px-7 sm:py-6">
      <p className="caption text-muted-foreground">
        Питання {step + 1} з {SURVEY_STEP_COUNT}
      </p>
      <FeedbackSurveyProgress current={step} total={SURVEY_STEP_COUNT} />
      <DialogTitle className="text-xl sm:text-2xl">{question.title}</DialogTitle>
      <DialogDescription>{question.hint}</DialogDescription>
      <div className="mt-4">
        <FeedbackSurveyStep question={question} values={values} setValue={setValue} />
      </div>
      <FeedbackSurveyFooter
        isFirstStep={step === 0}
        isLastStep={isLastStep}
        canProceed={isSurveyStepValid(step, values)}
        isSubmitting={isPending}
        onBack={() => setStep((current) => current - 1)}
        onNext={() => setStep((current) => current + 1)}
      />
    </form>
  );
};
