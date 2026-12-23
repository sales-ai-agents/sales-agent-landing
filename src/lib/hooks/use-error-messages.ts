import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { resolveError, resolveErrorCode, type ErrorDomain } from "@/lib/error-messages";

export interface ErrorMessages {
  readonly fromCode: (code: string, domain?: ErrorDomain) => string;
  readonly fromError: (error: unknown, domain?: ErrorDomain) => string;
}

export const useErrorMessages = (): ErrorMessages => {
  const t = useTranslations("errors");

  return useMemo(
    () => ({
      fromCode: (code, domain) => resolveErrorCode(t, code, domain),
      fromError: (error, domain) => resolveError(t, error, domain),
    }),
    [t]
  );
};
