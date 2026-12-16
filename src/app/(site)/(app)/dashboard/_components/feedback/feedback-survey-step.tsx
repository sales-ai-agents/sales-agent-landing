import type { UseFormSetValue } from "react-hook-form";

import {
  FRICTION_CODES,
  FRICTION_EXCLUSIVE_CODE,
  FRICTION_LABELS,
  MISSING_CODES,
  MISSING_LABELS,
  type FeedbackSurveyValues,
  type SurveyQuestion,
} from "@dashboard/feedback-survey";
import { FeedbackSurveyCommentStep } from "./feedback-survey-comment-step";
import { FeedbackSurveyOptionsStep } from "./feedback-survey-options-step";
import { FeedbackSurveyRatingStep } from "./feedback-survey-rating-step";

interface FeedbackSurveyStepProps {
  question: SurveyQuestion;
  values: FeedbackSurveyValues;
  setValue: UseFormSetValue<FeedbackSurveyValues>;
}

export const FeedbackSurveyStep = ({ question, values, setValue }: FeedbackSurveyStepProps) => {
  switch (question.field) {
    case "rating":
      return (
        <FeedbackSurveyRatingStep
          value={values.rating}
          onChange={(rating) => setValue("rating", rating)}
        />
      );
    case "friction":
      return (
        <FeedbackSurveyOptionsStep
          legend={question.title}
          codes={FRICTION_CODES}
          labels={FRICTION_LABELS}
          value={values.friction}
          exclusiveCode={FRICTION_EXCLUSIVE_CODE}
          onChange={(next) => setValue("friction", next)}
        />
      );
    case "missing":
      return (
        <FeedbackSurveyOptionsStep
          legend={question.title}
          codes={MISSING_CODES}
          labels={MISSING_LABELS}
          value={values.missing}
          onChange={(next) => setValue("missing", next)}
        />
      );
    case "comment":
      return (
        <FeedbackSurveyCommentStep
          label={question.title}
          value={values.comment}
          onChange={(comment) => setValue("comment", comment)}
        />
      );
  }
};
