import { Clock } from "lucide-react";

import { Textarea } from "@/components/ui";
import type { CustdevTextStep } from "@dashboard/types";

interface FeedbackSurveyCommentStepProps {
  step: CustdevTextStep;
  value: string;
  onChange: (comment: string) => void;
}

export const FeedbackSurveyCommentStep = ({
  step,
  value,
  onChange,
}: FeedbackSurveyCommentStepProps) => (
  <div className="flex flex-col gap-4">
    <Textarea
      aria-label={step.title}
      value={value}
      maxLength={step.max_length}
      placeholder={step.placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="min-h-30 rounded-xl"
    />
    <p className="bg-primary/10 text-primary flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium">
      <Clock className="size-4 shrink-0" aria-hidden="true" />
      {step.note}
    </p>
  </div>
);
