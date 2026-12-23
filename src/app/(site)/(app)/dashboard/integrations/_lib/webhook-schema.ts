import { z } from "zod";

import { resolveErrorCode, type ErrorsTranslator } from "@/lib/error-messages";
import type { Translator } from "@/lib/i18n/types";

export const WEBHOOK_URL_MAX_LENGTH = 500;

const HTTPS_PROTOCOL = "https:";

const parseUrl = (value: string): URL | null => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

export interface WebhookFormTranslators {
  t: Translator<"integrations.webhook.addDialog">;
  tValidation: Translator<"validation">;
  tErrors: ErrorsTranslator;
}

export const buildWebhookFormSchema = ({ t, tValidation, tErrors }: WebhookFormTranslators) =>
  z.object({
    url: z
      .string()
      .trim()
      .min(1, t("urlRequired"))
      .max(WEBHOOK_URL_MAX_LENGTH, tValidation("maxLength", { max: WEBHOOK_URL_MAX_LENGTH }))
      .refine((value) => parseUrl(value) !== null, {
        message: resolveErrorCode(tErrors, "invalid_url", "webhook"),
      })
      .refine((value) => parseUrl(value)?.protocol === HTTPS_PROTOCOL, {
        message: resolveErrorCode(tErrors, "https_required", "webhook"),
      }),
  });

export type WebhookFormData = z.infer<ReturnType<typeof buildWebhookFormSchema>>;
