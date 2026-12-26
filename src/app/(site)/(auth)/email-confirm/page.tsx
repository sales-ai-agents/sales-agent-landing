"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2, Mail } from "lucide-react";

import { Button, InputOTP, InputOTPGroup, InputOTPSlot, Label } from "@/components/ui";
import { useApiErrorToast, useEmailCode, useEmailConfirm, useMe } from "@/lib/hooks";
import { ApiError } from "@/lib/api-client";
import { DASHBOARD_HOME_ROUTE } from "@/lib/routes";

const RESEND_COOLDOWN_SEC = 60;

export default function EmailConfirmPage() {
  const router = useRouter();
  const t = useTranslations("auth");
  const showApiError = useApiErrorToast();
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SEC);

  const { data: account } = useMe();
  const emailCode = useEmailCode();
  const emailConfirm = useEmailConfirm();

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const handleConfirmError = (error: unknown): void => {
    setCode("");
    if (error instanceof ApiError && error.code === "bad_code") {
      const remaining = error.attemptsLeft ?? 0;
      toast.error(
        remaining === 0
          ? t("emailConfirm.codeBlocked")
          : t("emailConfirm.invalidCodeAttempts", { count: remaining })
      );
      return;
    }
    if (error instanceof ApiError && error.code === "too_many_attempts") {
      toast.error(t("emailConfirm.tooManyAttempts"));
      return;
    }
    showApiError(error, "auth");
  };

  const handleOtpChange = (value: string): void => {
    setCode(value);
    if (value.length === 6) {
      emailConfirm.mutate(
        { code: value },
        {
          onSuccess: (response) => {
            if (response.verified || response.already_verified) {
              router.replace("/email-confirmed");
            }
          },
          onError: handleConfirmError,
        }
      );
    }
  };

  const handleResend = (): void => {
    if (cooldown > 0) return;
    emailCode.mutate(undefined, {
      onSuccess: (response) => {
        if (response.already_verified) {
          toast.success(t("emailConfirm.alreadyVerified"));
          router.replace(DASHBOARD_HOME_ROUTE);
        } else {
          setCode("");
          toast.success(t("shared.newCodeSent"));
          setCooldown(RESEND_COOLDOWN_SEC);
        }
      },
      onError: (error) => {
        showApiError(error, "auth");
      },
    });
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("emailConfirm.title")}</h2>
        <p className="text-muted-foreground mt-2 text-base">{t("emailConfirm.description")}</p>
      </div>

      <div className="space-y-6">
        <div className="bg-primary/5 flex items-start gap-3 rounded-2xl p-4">
          <div className="bg-primary/10 flex h-9 w-9 shrink-0 items-center justify-center rounded-md">
            <Mail className="text-primary h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium">
              {account?.email
                ? t("shared.emailSentTo", { email: account.email })
                : t("shared.emailSent")}
            </p>
            <p className="text-muted-foreground mt-0.5 text-sm">{t("shared.checkInbox")}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Label>{t("shared.code.label")}</Label>
          <InputOTP
            maxLength={6}
            value={code}
            onChange={handleOtpChange}
            disabled={emailConfirm.isPending}
            aria-label={t("shared.code.ariaLabel")}
          >
            <InputOTPGroup className="w-full gap-1.5 sm:gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  className="h-12 w-full max-w-12 min-w-0 rounded-xl border text-base"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>

          {emailConfirm.isPending && (
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t("emailConfirm.verifying")}</span>
            </div>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          size="lg"
          onClick={handleResend}
          disabled={emailCode.isPending || cooldown > 0 || emailConfirm.isPending}
        >
          {emailCode.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("shared.sending")}
            </>
          ) : cooldown > 0 ? (
            t("emailConfirm.resendIn", { seconds: cooldown })
          ) : (
            t("shared.resendCode")
          )}
        </Button>
      </div>

      <Link
        href={DASHBOARD_HOME_ROUTE}
        className="text-primary mt-8 block text-sm font-medium hover:underline"
      >
        {t("emailConfirm.backToDashboard")}
      </Link>
    </div>
  );
}
