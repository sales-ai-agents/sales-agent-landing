import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface FeedbackSurveyFooterProps {
  isFirstStep: boolean;
  isSubmitting: boolean;
  canProceed: boolean;
  nextLabel: string;
  onBack: () => void;
}

export const FeedbackSurveyFooter = ({
  isFirstStep,
  isSubmitting,
  canProceed,
  nextLabel,
  onBack,
}: FeedbackSurveyFooterProps) => (
  <div className="flex items-center justify-between pt-5">
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isSubmitting}
      onClick={onBack}
      className={cn(isFirstStep && "invisible")}
    >
      <ArrowLeft aria-hidden="true" />
      Назад
    </Button>
    <Button type="submit" size="sm" disabled={!canProceed || isSubmitting}>
      {nextLabel}
      <ArrowRight aria-hidden="true" />
    </Button>
  </div>
);
