"use client";

import { useTranslations } from "next-intl";
import { MailWarning } from "lucide-react";

import { ConfirmEmailButton } from "@/components/dashboard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui";

interface EmailVerificationAlertProps {
  email: string;
}

export const EmailVerificationAlert = ({ email }: EmailVerificationAlertProps) => {
  const t = useTranslations("settings.emailVerification");
  const tEmailStatus = useTranslations("settings.profile.emailStatus");

  return (
    <Alert variant="warning">
      <MailWarning aria-hidden="true" />
      <AlertTitle>{tEmailStatus("notVerified")}</AlertTitle>
      <AlertDescription className="gap-2">
        <p>{t("description", { email })}</p>
        <ConfirmEmailButton
          label={t("confirm")}
          variant="outline"
          size="sm"
          className="self-start"
        />
      </AlertDescription>
    </Alert>
  );
};
