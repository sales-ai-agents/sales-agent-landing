"use client";

import { useState } from "react";
import { Loader2, Mail, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Label,
} from "@/components/ui";
import { useDeleteAccount, useDeleteCode, useErrorMessages, useMe } from "@/lib/hooks";
import { ApiError } from "@/lib/api-client";
import { SettingsSection } from "./settings-section";

const CONFIRM_KEYWORD = "DELETE";
const HAS_PASSWORD_CODE = "has_password";
const LOGIN_PATH = "/sign-in";
const OTP_LENGTH = 6;
const DEFAULT_RETRY_AFTER_SECONDS = 60;

const PasswordFlow = ({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) => {
  const t = useTranslations("settings.dangerZone");
  const tActions = useTranslations("common.actions");
  const tFields = useTranslations("common.fields");
  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const deleteAccount = useDeleteAccount();

  const canSubmit = password.length > 0 && confirmText === CONFIRM_KEYWORD;

  const handleDelete = (): void => {
    if (!canSubmit) return;
    setFieldError(null);

    deleteAccount.mutate(
      { password, confirm: CONFIRM_KEYWORD },
      {
        onSuccess,
        onError: (error) => {
          if (error instanceof ApiError && error.status === 403) {
            setFieldError(t("errors.wrongPassword"));
          } else {
            toast.error(t("errors.genericRetry"));
          }
        },
      }
    );
  };

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="delete-password">{tFields("password")}</Label>
          <Input
            id="delete-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldError(null);
            }}
            disabled={deleteAccount.isPending}
          />
          {fieldError && <p className="text-destructive text-sm">{fieldError}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="delete-confirm">{t("confirmLabel", { keyword: CONFIRM_KEYWORD })}</Label>
          <Input
            id="delete-confirm"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={CONFIRM_KEYWORD}
            disabled={deleteAccount.isPending}
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={deleteAccount.isPending}>
          {tActions("cancel")}
        </Button>
        <Button
          variant="destructive"
          onClick={handleDelete}
          disabled={!canSubmit || deleteAccount.isPending}
          aria-busy={deleteAccount.isPending}
        >
          {deleteAccount.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {t("deleteForever")}
        </Button>
      </DialogFooter>
    </>
  );
};

const CodeFlow = ({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) => {
  const t = useTranslations("settings.dangerZone");
  const tActions = useTranslations("common.actions");
  const tErrors = useTranslations("errors");
  const errorMessages = useErrorMessages();
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);

  const deleteCode = useDeleteCode();
  const deleteAccount = useDeleteAccount();

  const goToRequest = (): void => {
    setStep("request");
    setCode("");
    setFieldError(null);
  };

  const handleSendCode = (): void => {
    setFieldError(null);
    deleteCode.mutate(undefined, {
      onSuccess: (data) => {
        setSentTo(data.sent_to);
        setStep("confirm");
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 429) {
          const seconds = error.retryAfter ?? DEFAULT_RETRY_AFTER_SECONDS;
          setFieldError(t("errors.tooFrequent", { seconds }));
        } else if (error instanceof ApiError && error.code === HAS_PASSWORD_CODE) {
          setFieldError(errorMessages.fromCode(error.code, "auth"));
        } else {
          toast.error(t("errors.sendCodeFailed"));
        }
      },
    });
  };

  const handleDelete = (): void => {
    if (code.length !== OTP_LENGTH) return;
    setFieldError(null);

    deleteAccount.mutate(
      { code, confirm: CONFIRM_KEYWORD },
      {
        onSuccess,
        onError: (error) => {
          if (!(error instanceof ApiError)) {
            toast.error(tErrors("generic"));
            return;
          }
          if (error.status === 403) {
            const attempts = error.attemptsLeft;
            setFieldError(
              attempts !== undefined
                ? t("errors.wrongCodeAttemptsLeft", { attempts })
                : t("errors.wrongCode")
            );
            setCode("");
            return;
          }
          if (error.code === "code_expired" || error.code === "code_required") {
            setFieldError(t("errors.codeExpired"));
            goToRequest();
            return;
          }
          if (error.code === "too_many_attempts") {
            setFieldError(t("errors.tooManyAttempts"));
            goToRequest();
            return;
          }
          toast.error(tErrors("generic"));
        },
      }
    );
  };

  if (step === "request") {
    return (
      <>
        <div className="flex flex-col gap-4">
          <p className="text-muted-foreground text-sm">{t("codeFlow.intro")}</p>
          <div className="flex flex-col gap-2">
            <Label htmlFor="delete-confirm-keyword">
              {t("confirmLabel", { keyword: CONFIRM_KEYWORD })}
            </Label>
            <Input
              id="delete-confirm-keyword"
              value={confirmText}
              onChange={(e) => {
                setConfirmText(e.target.value);
                setFieldError(null);
              }}
              placeholder={CONFIRM_KEYWORD}
              disabled={deleteCode.isPending}
            />
          </div>
          {fieldError && <p className="text-destructive text-sm">{fieldError}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={deleteCode.isPending}>
            {tActions("cancel")}
          </Button>
          <Button
            variant="destructive"
            onClick={handleSendCode}
            disabled={confirmText !== CONFIRM_KEYWORD || deleteCode.isPending}
            aria-busy={deleteCode.isPending}
          >
            {deleteCode.isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Mail aria-hidden="true" />
            )}
            {t("codeFlow.sendCode")}
          </Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <p className="text-muted-foreground text-sm">
          {t.rich("codeFlow.codeSent", {
            email: sentTo,
            b: (chunks) => <b>{chunks}</b>,
          })}
        </p>
        <div className="flex flex-col items-start gap-2">
          <Label>{t("codeFlow.codeLabel")}</Label>
          <InputOTP
            maxLength={OTP_LENGTH}
            value={code}
            onChange={(val) => {
              setCode(val);
              setFieldError(null);
            }}
            disabled={deleteAccount.isPending}
          >
            <InputOTPGroup>
              {Array.from({ length: OTP_LENGTH }, (_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {fieldError && <p className="text-destructive text-sm">{fieldError}</p>}
        </div>
      </div>
      <DialogFooter className="sm:flex-col sm:items-stretch">
        <Button variant="ghost" onClick={goToRequest} disabled={deleteAccount.isPending}>
          {t("codeFlow.requestNewCode")}
        </Button>
        <Button
          variant="destructive"
          onClick={handleDelete}
          disabled={code.length !== OTP_LENGTH || deleteAccount.isPending}
          aria-busy={deleteAccount.isPending}
        >
          {deleteAccount.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {t("deleteForever")}
        </Button>
      </DialogFooter>
    </>
  );
};

export const DangerZone = () => {
  const t = useTranslations("settings.dangerZone");
  const [isOpen, setIsOpen] = useState(false);
  const { data: account } = useMe();
  const isPasswordAccount = !account?.sign_in || account.sign_in === "password";

  const handleSuccess = (): void => {
    window.location.assign(LOGIN_PATH);
  };

  return (
    <SettingsSection destructive title={t("title")} description={t("description")}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <TriangleAlert className="text-destructive size-5 shrink-0" aria-hidden="true" />
          <p className="text-muted-foreground text-sm">{t("warning")}</p>
        </div>
        <Button variant="destructive" className="shrink-0" onClick={() => setIsOpen(true)}>
          {t("deleteAccount")}
        </Button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <TriangleAlert className="size-5" aria-hidden="true" />
              {t("dialog.title")}
            </DialogTitle>
            <DialogDescription>{t("dialog.description")}</DialogDescription>
          </DialogHeader>

          {isPasswordAccount ? (
            <PasswordFlow onSuccess={handleSuccess} onClose={() => setIsOpen(false)} />
          ) : (
            <CodeFlow onSuccess={handleSuccess} onClose={() => setIsOpen(false)} />
          )}
        </DialogContent>
      </Dialog>
    </SettingsSection>
  );
};
