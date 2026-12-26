"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ConfirmEmailButton } from "@/components/dashboard";
import { buttonVariants } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useErrorMessages } from "@/lib/hooks";

const EMAIL_NOT_VERIFIED = "email_not_verified";
const BILLING_ERROR_CODES: ReadonlySet<string> = new Set(["plan_expired", "minutes_exhausted"]);
const INLINE_LINK = buttonVariants({ variant: "link", className: "h-auto p-0 align-baseline" });

interface CallNoticeProps {
  error: Error;
}

const NoticeAction = ({ code }: { code: string | undefined }) => {
  const t = useTranslations("quickStart.call.links");
  if (code === EMAIL_NOT_VERIFIED) {
    return <ConfirmEmailButton label={t("confirmEmail")} variant="link" className={INLINE_LINK} />;
  }
  if (code && BILLING_ERROR_CODES.has(code)) {
    return (
      <Link href="/dashboard/billing" className={INLINE_LINK}>
        {t("choosePlan")}
      </Link>
    );
  }
  return null;
};

export const CallNotice = ({ error }: CallNoticeProps) => {
  const errorMessages = useErrorMessages();
  const code = error instanceof ApiError ? error.code : undefined;

  return (
    <p className="text-destructive text-sm" role="alert">
      {errorMessages.fromError(error, "agent")} <NoticeAction code={code} />
    </p>
  );
};
