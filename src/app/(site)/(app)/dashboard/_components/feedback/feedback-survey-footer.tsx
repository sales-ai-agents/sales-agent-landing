import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface FeedbackSurveyFooterProps {
  isFirstStep: boolean;
  isLastStep: boolean;
  canProceed: boolean;
  isSubmitting: boolean;
  onBack: () => void;
  onNext: () => void;
}

export const FeedbackSurveyFooter = ({
  isFirstStep,
  isLastStep,
  canProceed,
  isSubmitting,
  onBack,
  onNext,
}: FeedbackSurveyFooterProps) => {
  const submitLabel = isSubmitting ? "Надсилаємо..." : "Надіслати відгук";
  const nextLabel = isLastStep ? submitLabel : "Далі";

  return (
    <div className="flex items-center justify-between pt-5">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onBack}
        className={cn(isFirstStep && "invisible")}
      >
        <ArrowLeft aria-hidden="true" />
        Назад
      </Button>
      <Button
        type={isLastStep ? "submit" : "button"}
        size="sm"
        disabled={!canProceed || isSubmitting}
        onClick={isLastStep ? undefined : onNext}
      >
        {nextLabel}
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  );
};
