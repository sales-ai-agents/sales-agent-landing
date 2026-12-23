import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { ApiError } from "@/lib/api-client";
import { INAPPROPRIATE_CONTENT_CODE, type ErrorDomain } from "@/lib/error-messages";
import { useErrorMessages } from "./use-error-messages";

const appendFields = (message: string, error: unknown): string => {
  if (!(error instanceof ApiError) || !error.fields?.length) return message;
  return `${message} ${[...new Set(error.fields)].join(", ")}`;
};

export const useApiErrorToast = (): ((error: unknown, domain?: ErrorDomain) => void) => {
  const errorMessages = useErrorMessages();

  return useCallback(
    (error, domain) => {
      toast.error(appendFields(errorMessages.fromError(error, domain), error));
    },
    [errorMessages]
  );
};

export const useApiFormError = <TValues extends FieldValues>(
  setError: UseFormSetError<TValues>
): ((error: unknown, domain?: ErrorDomain) => void) => {
  const t = useTranslations("errors");
  const showApiError = useApiErrorToast();

  return useCallback(
    (error, domain) => {
      if (error instanceof ApiError && error.code === INAPPROPRIATE_CONTENT_CODE && error.field) {
        setError(error.field as Path<TValues>, { message: t("inappropriateContent") });
        return;
      }
      showApiError(error, domain);
    },
    [setError, showApiError, t]
  );
};
