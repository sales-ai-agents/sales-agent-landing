"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MailWarning } from "lucide-react";

import { Alert, AlertDescription, AlertTitle, Button } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { AUTH_ERROR_MESSAGES } from "@/lib/error-messages";
import { useEmailCode } from "@/lib/hooks";
import { handleMutationError } from "@/lib/mutation-error";

const EMAIL_CONFIRM_PATH = "/email-confirm";
const CODE_ALREADY_SENT_ERROR = "too_soon";

interface EmailVerificationAlertProps {
  email: string;
}

export const EmailVerificationAlert = ({ email }: EmailVerificationAlertProps) => {
  const router = useRouter();
  const emailCode = useEmailCode();

  const handleSendCode = (): void => {
    emailCode.mutate(undefined, {
      onSuccess: (response) => {
        if (response.already_verified) {
          toast.success("Пошта вже підтверджена");
          return;
        }
        router.push(EMAIL_CONFIRM_PATH);
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === CODE_ALREADY_SENT_ERROR) {
          router.push(EMAIL_CONFIRM_PATH);
          return;
        }
        handleMutationError(error, AUTH_ERROR_MESSAGES);
      },
    });
  };

  return (
    <Alert variant="warning">
      <MailWarning aria-hidden="true" />
      <AlertTitle>Пошту не підтверджено</AlertTitle>
      <AlertDescription className="gap-2">
        <p>
          Поки пошта не підтверджена, агенти не телефонують, а тестові дзвінки та обдзвін
          недоступні. Код надійде на {email}.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={handleSendCode}
          disabled={emailCode.isPending}
        >
          {emailCode.isPending ? "Надсилаємо..." : "Підтвердити пошту"}
        </Button>
      </AlertDescription>
    </Alert>
  );
};
