import { useState } from "react";

import { CUSTDEV_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import { findStepIndex, isStepAnswerValid } from "@dashboard/feedback-survey";
import { useSaveCustdevStep } from "@dashboard/hooks";
import type {
  CustdevAnswerValue,
  CustdevAnswers,
  CustdevStepId,
  CustdevSurvey,
  CustdevSurveyFinal,
} from "@dashboard/types";

interface UseFeedbackSurveyParams {
  survey: CustdevSurvey;
  nextStep: CustdevStepId | null;
  savedAnswers: CustdevAnswers;
}

export const useFeedbackSurvey = ({ survey, nextStep, savedAnswers }: UseFeedbackSurveyParams) => {
  const { steps } = survey;
  const [stepIndex, setStepIndex] = useState(() => findStepIndex(steps, nextStep));
  const [answers, setAnswers] = useState<CustdevAnswers>(savedAnswers);
  const [final, setFinal] = useState<CustdevSurveyFinal | null>(null);
  const { mutateAsync: saveStep, isPending } = useSaveCustdevStep();

  const step = steps[stepIndex];
  const value = answers[step.id];
  const isLastStep = stepIndex === steps.length - 1;

  const setValue = (next: CustdevAnswerValue): void => {
    setAnswers((current) => ({ ...current, [step.id]: next }));
  };

  const goBack = (): void => setStepIndex((current) => Math.max(current - 1, 0));

  const submitStep = async (): Promise<void> => {
    if (value === undefined) return;

    try {
      const response = await saveStep({ step: step.id, value });
      if (isLastStep) setFinal(response.final ?? survey.final);
      else setStepIndex((current) => current + 1);
    } catch (error) {
      handleMutationError(error, CUSTDEV_ERROR_MESSAGES);
    }
  };

  return {
    step,
    value,
    final,
    isFirstStep: stepIndex === 0,
    isSubmitting: isPending,
    canProceed: isStepAnswerValid(step, value),
    setValue,
    goBack,
    submitStep,
  };
};
