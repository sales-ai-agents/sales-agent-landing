"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { ASSISTANT_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import { useResetAssistant } from "@dashboard/hooks";

interface AssistantResetButtonProps {
  isDisabled: boolean;
}

export const AssistantResetButton = ({ isDisabled }: AssistantResetButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const resetAssistant = useResetAssistant();

  const handleConfirm = (): void => {
    resetAssistant.mutate(undefined, {
      onSuccess: () => setIsOpen(false),
      onError: (error) => handleMutationError(error, ASSISTANT_ERROR_MESSAGES),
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
        Нова розмова
      </Button>
      <ConfirmDialog
        open={isOpen}
        title="Почати нову розмову?"
        description="Усю історію розмов із помічником буде видалено. Уже виконані дії не скасовуються."
        confirmLabel="Почати заново"
        isDestructive
        isPending={resetAssistant.isPending}
        onConfirm={handleConfirm}
        onOpenChange={setIsOpen}
      />
    </>
  );
};
