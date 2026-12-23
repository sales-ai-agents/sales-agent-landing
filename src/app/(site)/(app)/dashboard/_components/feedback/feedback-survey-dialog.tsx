"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Dialog, DialogClose, DialogContent } from "@/components/ui";
import type { CustdevAnswers, CustdevStepId, CustdevSurvey } from "@dashboard/types";
import { FeedbackSurvey } from "./feedback-survey";

interface FeedbackSurveyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  survey: CustdevSurvey;
  nextStep: CustdevStepId | null;
  savedAnswers: CustdevAnswers;
}

export const FeedbackSurveyDialog = ({
  open,
  onOpenChange,
  survey,
  nextStep,
  savedAnswers,
}: FeedbackSurveyDialogProps) => {
  const t = useTranslations("common.actions");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 p-0 shadow-2xl sm:max-w-155">
        <DialogClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("close")}
              className="bg-muted absolute top-4 right-4"
            />
          }
        >
          <X aria-hidden="true" />
        </DialogClose>
        <FeedbackSurvey
          survey={survey}
          nextStep={nextStep}
          savedAnswers={savedAnswers}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
