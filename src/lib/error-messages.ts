import type { Messages } from "next-intl";

import { ApiError } from "@/lib/api-client";
import { CodedError } from "@/lib/coded-error";
import type { TranslationKey, Translator } from "@/lib/i18n/types";

type ErrorCatalog = Messages["errors"];

export type ErrorDomain = Exclude<
  keyof ErrorCatalog,
  "generic" | "inappropriateContent" | "common"
>;

export type ErrorsTranslator = Translator<"errors">;

export const INAPPROPRIATE_CONTENT_CODE = "inappropriate_content";

export const WEBHOOK_URL_ERROR_CODES: ReadonlySet<string> = new Set([
  "https_required",
  "port_not_allowed",
  "private_address",
  "host_not_resolved",
  "invalid_url",
]);

export const CRM_CREDENTIAL_ERROR_CODES: ReadonlySet<string> = new Set([
  "credentials_required",
  "invalid_url",
  "auth_failed",
  "no_access",
  "leads_disabled",
]);

const lookup = (t: ErrorsTranslator, key: string): string | undefined => {
  const messageKey = key as TranslationKey<"errors">;
  return t.has(messageKey) ? t(messageKey) : undefined;
};

export const findErrorMessage = (
  t: ErrorsTranslator,
  code: string,
  domain?: ErrorDomain
): string | undefined => {
  const domainMessage = domain ? lookup(t, `${domain}.${code}`) : undefined;
  return domainMessage ?? lookup(t, `common.${code}`);
};

export const resolveErrorCode = (t: ErrorsTranslator, code: string, domain?: ErrorDomain): string =>
  findErrorMessage(t, code, domain) ?? t("generic");

const readErrorCode = (error: unknown): string | undefined =>
  error instanceof ApiError || error instanceof CodedError ? error.code : undefined;

export const resolveError = (t: ErrorsTranslator, error: unknown, domain?: ErrorDomain): string => {
  const code = readErrorCode(error);
  return code ? resolveErrorCode(t, code, domain) : t("generic");
};
