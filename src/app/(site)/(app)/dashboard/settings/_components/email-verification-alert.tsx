"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { MailWarning } from "lucide-react";

import { Alert, AlertDescription, AlertTitle, Button } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useApiErrorToast, useEmailCode } from "@/lib/hooks";

const EMAIL_CONFIRM_PATH = "/email-confirm";
const CODE_ALREADY_SENT_ERROR = "too_soon";

interface EmailVerificationAlertProps {
  email: string;
}

export const EmailVerificationAlert = ({ email }: EmailVerificationAlertProps) => {
  const t = useTranslations("settings.emailVerification");
  const tEmailStatus = useTranslations("settings.profile.emailStatus");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const router = useRouter();
  const emailCode = useEmailCode();

  const handleSendCode = (): void => {
    emailCode.mutate(undefined, {
      onSuccess: (response) => {
        if (response.already_verified) {
          toast.success(t("alreadyVerified"));
          return;
        }
        router.push(EMAIL_CONFIRM_PATH);
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === CODE_ALREADY_SENT_ERROR) {
          router.push(EMAIL_CONFIRM_PATH);
          return;
        }
        showApiError(error, "auth");
      },
    });
  };

  return (
    <Alert variant="warning">
      <MailWarning aria-hidden="true" />
      <AlertTitle>{tEmailStatus("notVerified")}</AlertTitle>
      <AlertDescription className="gap-2">
        <p>{t("description", { email })}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={handleSendCode}
          disabled={emailCode.isPending}
        >
          {emailCode.isPending ? tStatus("sending") : t("confirm")}
        </Button>
      </AlertDescription>
    </Alert>
  );
};
