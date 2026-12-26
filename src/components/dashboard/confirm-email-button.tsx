"use client";

import type { ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useApiErrorToast, useEmailCode } from "@/lib/hooks";

const EMAIL_CONFIRM_PATH = "/email-confirm";
const CODE_ALREADY_SENT_ERROR = "too_soon";

type ConfirmEmailButtonProps = Omit<ComponentProps<typeof Button>, "onClick" | "children"> & {
  label: string;
};

/** Sends a fresh code before opening the confirmation page, which does not send one itself. */
export const ConfirmEmailButton = ({ label, disabled, ...props }: ConfirmEmailButtonProps) => {
  const t = useTranslations("settings.emailVerification");
  const tStatus = useTranslations("common.status");
  const router = useRouter();
  const showApiError = useApiErrorToast();
  const emailCode = useEmailCode();

  const handleClick = (): void => {
    emailCode.mutate(undefined, {
      onSuccess: ({ already_verified }) => {
        if (already_verified) toast.success(t("alreadyVerified"));
        else router.push(EMAIL_CONFIRM_PATH);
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
    <Button
      type="button"
      disabled={disabled || emailCode.isPending}
      onClick={handleClick}
      {...props}
    >
      {emailCode.isPending ? tStatus("sending") : label}
    </Button>
  );
};
