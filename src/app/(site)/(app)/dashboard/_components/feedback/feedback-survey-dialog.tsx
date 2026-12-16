"use client";

import { X } from "lucide-react";

import { Button, Dialog, DialogClose, DialogContent } from "@/components/ui";
import { FeedbackSurvey } from "./feedback-survey";

interface FeedbackSurveyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted: () => void;
}

export const FeedbackSurveyDialog = ({
  open,
  onOpenChange,
  onSubmitted,
}: FeedbackSurveyDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent showCloseButton={false} className="gap-0 p-0 shadow-2xl sm:max-w-155">
      <DialogClose
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Закрити"
            className="bg-muted absolute top-4 right-4"
          />
        }
      >
        <X aria-hidden="true" />
      </DialogClose>
      <FeedbackSurvey onSubmitted={onSubmitted} onClose={() => onOpenChange(false)} />
    </DialogContent>
  </Dialog>
);
