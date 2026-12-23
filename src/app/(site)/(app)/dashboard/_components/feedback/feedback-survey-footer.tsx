import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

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
}: FeedbackSurveyFooterProps) => {
  const t = useTranslations("common.actions");

  return (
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
        {t("back")}
      </Button>
      <Button type="submit" size="sm" disabled={!canProceed || isSubmitting}>
        {nextLabel}
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  );
};
