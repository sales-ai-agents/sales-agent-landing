"use client";

import { MailWarning } from "lucide-react";
import { useTranslations } from "next-intl";

import { ConfirmEmailButton } from "@/components/dashboard";

interface ConfirmEmailNoticeProps {
  email: string;
}

export const ConfirmEmailNotice = ({ email }: ConfirmEmailNoticeProps) => {
  const t = useTranslations("quickStart.call.confirmEmail");

  return (
    <div className="bg-warning/10 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
      <MailWarning className="text-warning size-5 shrink-0" aria-hidden="true" />
      <p className="flex-1 text-sm break-words">{t("text", { email })}</p>
      <ConfirmEmailButton label={t("action")} size="sm" />
    </div>
  );
};
