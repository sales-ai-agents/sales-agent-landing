import { useCallback } from "react";
import { useTranslations } from "next-intl";

import { ApiError } from "@/lib/api-client";
import { useErrorMessages } from "@/lib/hooks";
import type { TranslationKey } from "@/lib/i18n/types";

export const useCheckoutErrorMessage = (): ((error: unknown) => string) => {
  const t = useTranslations("billing.checkoutErrors");
  const errorMessages = useErrorMessages();

  return useCallback(
    (error: unknown): string => {
      if (error instanceof ApiError) {
        const key = error.code as TranslationKey<"billing.checkoutErrors">;
        if (t.has(key)) return t(key);
      }

      return errorMessages.fromError(error);
    },
    [t, errorMessages]
  );
};
