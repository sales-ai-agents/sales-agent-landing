import { Toggle, ToggleGroup } from "@/components/ui";
import { SURVEY_RATINGS, UNSET_RATING } from "@dashboard/feedback-survey";

interface FeedbackSurveyRatingStepProps {
  value: number;
  onChange: (rating: number) => void;
}

export const FeedbackSurveyRatingStep = ({ value, onChange }: FeedbackSurveyRatingStepProps) => (
  <div>
    <ToggleGroup
      aria-label="Оцінка від 1 до 5"
      value={value === UNSET_RATING ? [] : [String(value)]}
      onValueChange={(next) => {
        const rating = next.at(-1);
        if (rating) onChange(Number(rating));
      }}
      className="grid grid-cols-5 gap-1.5 sm:gap-2"
    >
      {SURVEY_RATINGS.map((rating) => (
        <Toggle
          key={rating}
          value={String(rating)}
          className="font-heading text-foreground data-pressed:text-primary-foreground h-13 rounded-xl border-[1.5px] text-xl font-semibold sm:h-14"
        >
          {rating}
        </Toggle>
      ))}
    </ToggleGroup>
    <div className="text-muted-foreground flex justify-between pt-2 text-xs">
      <span>Дуже незручно</span>
      <span>Дуже зручно</span>
    </div>
  </div>
);
