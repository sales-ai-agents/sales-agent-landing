import type { CustdevAnswerValue, CustdevStep } from "@dashboard/types";
import { FeedbackSurveyCommentStep } from "./feedback-survey-comment-step";
import { FeedbackSurveyOptionsStep } from "./feedback-survey-options-step";
import { FeedbackSurveyRatingStep } from "./feedback-survey-rating-step";

interface FeedbackSurveyStepProps {
  step: CustdevStep;
  value: CustdevAnswerValue | undefined;
  onChange: (value: CustdevAnswerValue) => void;
}

export const FeedbackSurveyStep = ({ step, value, onChange }: FeedbackSurveyStepProps) => {
  switch (step.type) {
    case "rating":
      return (
        <FeedbackSurveyRatingStep
          step={step}
          value={typeof value === "number" ? value : null}
          onChange={onChange}
        />
      );
    case "multi":
      return (
        <FeedbackSurveyOptionsStep
          step={step}
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
        />
      );
    case "text":
      return (
        <FeedbackSurveyCommentStep
          step={step}
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
        />
      );
  }
};
