import { Toggle, ToggleGroup } from "@/components/ui";
import type { CustdevRatingStep } from "@dashboard/types";

interface FeedbackSurveyRatingStepProps {
  step: CustdevRatingStep;
  value: number | null;
  onChange: (rating: number) => void;
}

export const FeedbackSurveyRatingStep = ({
  step,
  value,
  onChange,
}: FeedbackSurveyRatingStepProps) => {
  const ratings = Array.from({ length: step.max - step.min + 1 }, (_, index) => step.min + index);

  return (
    <div>
      <ToggleGroup
        aria-label={step.title}
        value={value === null ? [] : [String(value)]}
        onValueChange={(next) => {
          const rating = next.at(-1);
          if (rating) onChange(Number(rating));
        }}
        className="grid gap-1.5 sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${ratings.length}, minmax(0, 1fr))` }}
      >
        {ratings.map((rating) => (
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
        <span>{step.min_label}</span>
        <span>{step.max_label}</span>
      </div>
    </div>
  );
};
