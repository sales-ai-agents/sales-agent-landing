import { Clock } from "lucide-react";

import { Textarea } from "@/components/ui";
import { FEEDBACK_MESSAGE_MAX_LENGTH } from "@/lib/schemas";
import { FEEDBACK_BONUS_MINUTES } from "@dashboard/feedback-survey";

const REVIEW_DAYS = 2;

interface FeedbackSurveyCommentStepProps {
  label: string;
  value: string;
  onChange: (comment: string) => void;
}

export const FeedbackSurveyCommentStep = ({
  label,
  value,
  onChange,
}: FeedbackSurveyCommentStepProps) => (
  <div className="flex flex-col gap-4">
    <Textarea
      aria-label={label}
      value={value}
      maxLength={FEEDBACK_MESSAGE_MAX_LENGTH}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Наприклад: довго шукав, де підключити номер; хочеться бачити, скільки коштує кожен дзвінок"
      className="min-h-30 rounded-xl"
    />
    <p className="bg-primary/10 text-primary flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium">
      <Clock className="size-4 shrink-0" aria-hidden="true" />
      Ми прочитаємо відповіді й нарахуємо {FEEDBACK_BONUS_MINUTES} хвилин протягом {REVIEW_DAYS}{" "}
      робочих днів
    </p>
  </div>
);
