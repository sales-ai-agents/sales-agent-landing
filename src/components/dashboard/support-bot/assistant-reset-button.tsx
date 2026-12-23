"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { useApiErrorToast } from "@/lib/hooks";
import { useResetAssistant } from "@dashboard/hooks";

interface AssistantResetButtonProps {
  isDisabled: boolean;
}

export const AssistantResetButton = ({ isDisabled }: AssistantResetButtonProps) => {
  const t = useTranslations("assistant.reset");
  const [isOpen, setIsOpen] = useState(false);
  const resetAssistant = useResetAssistant();
  const showApiError = useApiErrorToast();

  const handleConfirm = (): void => {
    resetAssistant.mutate(undefined, {
      onSuccess: () => setIsOpen(false),
      onError: (error) => showApiError(error, "assistant"),
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isDisabled}
        onClick={() => setIsOpen(true)}
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        {t("button")}
      </Button>
      <ConfirmDialog
        open={isOpen}
        title={t("title")}
        description={t("description")}
        confirmLabel={t("confirm")}
        isDestructive
        isPending={resetAssistant.isPending}
        onConfirm={handleConfirm}
        onOpenChange={setIsOpen}
      />
    </>
  );
};
