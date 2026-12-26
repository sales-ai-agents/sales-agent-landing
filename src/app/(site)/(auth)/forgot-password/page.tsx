"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2, Mail } from "lucide-react";

import { Button, Input, InputOTP, InputOTPGroup, InputOTPSlot, Label } from "@/components/ui";
import { PasswordHints } from "@/components/auth/password-hints";
import { PasswordInput } from "@/components/auth/password-input";
import { REQUIRED_PASSWORD_RULE } from "@/lib/password-rules";
import {
  buildForgotPasswordSchema,
  buildResetPasswordSchema,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
} from "@/lib/schemas";
import { useApiErrorToast, usePasswordReset, usePasswordResetConfirm } from "@/lib/hooks";
import { ApiError } from "@/lib/api-client";

const RESEND_COOLDOWN_SEC = 60;
const RESET_CODE_LENGTH = 6;

type Step = "email" | "reset";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const tValidation = useTranslations("validation");
  const showApiError = useApiErrorToast();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const passwordReset = usePasswordReset();
  const confirmReset = usePasswordResetConfirm();

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const emailSchema = useMemo(() => buildForgotPasswordSchema(tValidation), [tValidation]);
  const resetSchema = useMemo(() => buildResetPasswordSchema(tValidation), [tValidation]);

  const emailForm = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const passwordValue = resetForm.watch("password", "");

  const onSubmitEmail = (data: ForgotPasswordFormData): void => {
    passwordReset.mutate(data, {
      onSuccess: () => {
        setEmail(data.email);
        setStep("reset");
        setCooldown(RESEND_COOLDOWN_SEC);
      },
      onError: (error) => {
        showApiError(error, "auth");
      },
    });
  };

  const handleResend = (): void => {
    if (cooldown > 0) return;
    passwordReset.mutate(
      { email },
      {
        onSuccess: () => {
          setOtp("");
          toast.success(t("shared.newCodeSent"));
          setCooldown(RESEND_COOLDOWN_SEC);
        },
        onError: (error) => {
          showApiError(error, "auth");
        },
      }
    );
  };

  const handleBackToEmail = (): void => {
    setStep("email");
    setOtp("");
    resetForm.reset();
  };

  const handleResetError = (error: unknown): void => {
    if (!(error instanceof ApiError) || error.code !== "invalid_code") {
      showApiError(error, "auth");
      return;
    }
    setOtp("");
    if (error.attemptsLeft === 0) {
      toast.error(t("forgotPassword.reset.codeBlocked"));
      handleBackToEmail();
      return;
    }
    toast.error(
      typeof error.attemptsLeft === "number"
        ? t("forgotPassword.reset.invalidCodeAttempts", { count: error.attemptsLeft })
        : t("forgotPassword.reset.invalidCode")
    );
  };

  const onSubmitReset = (data: ResetPasswordFormData): void => {
    if (otp.length < RESET_CODE_LENGTH) {
      toast.error(t("forgotPassword.reset.codeRequired", { length: RESET_CODE_LENGTH }));
      return;
    }

    confirmReset.mutate(
      { email, code: otp, password: data.password },
      {
        onSuccess: () => {
          toast.success(t("forgotPassword.reset.success"));
          router.replace("/sign-in");
        },
        onError: handleResetError,
      }
    );
  };

  if (step === "reset") {
    return (
      <div>
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            {t("forgotPassword.reset.title")}
          </h2>
          <p className="text-muted-foreground mt-2 text-base">
            {t("forgotPassword.reset.description", { email })}
          </p>
        </div>

        <div className="bg-primary/5 mb-5 flex items-start gap-3 rounded-2xl p-4">
          <div className="bg-primary/10 flex h-9 w-9 shrink-0 items-center justify-center rounded-md">
            <Mail className="text-primary h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium">{t("shared.emailSentTo", { email })}</p>
            <p className="text-muted-foreground mt-0.5 text-sm">{t("shared.checkInbox")}</p>
          </div>
        </div>

        <form onSubmit={resetForm.handleSubmit(onSubmitReset)} className="space-y-5">
          <div className="flex flex-col gap-3">
            <Label>{t("shared.code.label")}</Label>
            <InputOTP
              maxLength={RESET_CODE_LENGTH}
              value={otp}
              onChange={setOtp}
              aria-label={t("shared.code.ariaLabel")}
            >
              <InputOTPGroup className="w-full gap-1.5 sm:gap-2">
                {Array.from({ length: RESET_CODE_LENGTH }).map((_, i) => (
                  <InputOTPSlot
                    key={i}
                    index={i}
                    className="h-12 w-full max-w-12 min-w-0 rounded-xl border text-base"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">{t("forgotPassword.reset.newPassword")}</Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="******************"
              {...resetForm.register("password")}
            />
            {resetForm.formState.errors.password && (
              <p role="alert" className="text-destructive text-sm">
                {resetForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <div className="bg-primary/5 rounded-2xl p-4">
            <PasswordHints value={passwordValue} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="confirmPassword">{t("forgotPassword.reset.confirmPassword")}</Label>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="******************"
              {...resetForm.register("confirmPassword")}
            />
            {resetForm.formState.errors.confirmPassword && (
              <p role="alert" className="text-destructive text-sm">
                {resetForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={
              confirmReset.isPending ||
              otp.length < RESET_CODE_LENGTH ||
              !REQUIRED_PASSWORD_RULE.test(passwordValue) ||
              !resetForm.watch("confirmPassword")
            }
          >
            {confirmReset.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {tCommon("status.saving")}
              </>
            ) : (
              t("forgotPassword.reset.submit")
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            size="lg"
            onClick={handleResend}
            disabled={passwordReset.isPending || cooldown > 0}
          >
            {passwordReset.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("shared.sending")}
              </>
            ) : cooldown > 0 ? (
              t("forgotPassword.reset.resendIn", { seconds: cooldown })
            ) : (
              t("shared.resendCode")
            )}
          </Button>
        </form>

        <Button
          type="button"
          variant="ghost"
          className="text-primary mt-6 h-auto p-0 text-sm font-medium"
          onClick={handleBackToEmail}
        >
          {t("forgotPassword.reset.backToEmail")}
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          {t("forgotPassword.request.title")}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          {t("forgotPassword.request.description")}
        </p>
      </div>

      <form onSubmit={emailForm.handleSubmit(onSubmitEmail)} className="space-y-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{tCommon("fields.email")}</Label>
          <Input
            id="email"
            type="email"
            placeholder={t("shared.emailPlaceholder")}

            {...emailForm.register("email")}
          />
          {emailForm.formState.errors.email && (
            <p role="alert" className="text-destructive text-sm">
              {emailForm.formState.errors.email.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={passwordReset.isPending}>
          {passwordReset.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("shared.sending")}
            </>
          ) : (
            t("forgotPassword.request.submit")
          )}
        </Button>

        <div className="bg-primary/5 flex items-start gap-3 rounded-2xl p-4">
          <div className="bg-primary/10 flex h-9 w-9 shrink-0 items-center justify-center rounded-md">
            <Mail className="text-primary h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium">{t("forgotPassword.request.notice.title")}</p>
            <p className="text-muted-foreground mt-0.5 text-sm">
              {t("forgotPassword.request.notice.description", { length: RESET_CODE_LENGTH })}
            </p>
          </div>
        </div>

        <p className="text-muted-foreground text-center text-sm">
          {t.rich("shared.noAccount", {
            link: (chunks) => (
              <Link href="/sign-up" className="text-primary font-medium hover:underline">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </form>

      <Link href="/sign-in" className="text-primary mt-8 block text-sm font-medium hover:underline">
        {t("forgotPassword.request.backToSignIn")}
      </Link>
    </div>
  );
}
