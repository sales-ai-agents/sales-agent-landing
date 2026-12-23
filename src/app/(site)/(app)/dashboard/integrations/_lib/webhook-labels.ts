import type { Translator } from "@/lib/i18n/types";
import type { DeliveryStatus, TestWebhookResponse } from "@dashboard/types";

type DeliveryBadgeVariant = "success" | "warning" | "destructive" | "secondary";

const UNKNOWN_RESPONSE_CODE = "—";

export const DELIVERY_STATUS_VARIANTS: Record<DeliveryStatus, DeliveryBadgeVariant> = {
  delivered: "success",
  pending: "warning",
  failed: "destructive",
  cancelled: "secondary",
};

export interface TestResultMessage {
  tone: "success" | "destructive";
  title: string;
  description: string | null;
}

export const describeTestResult = (
  { ok, response_code: responseCode, error }: TestWebhookResponse,
  t: Translator<"integrations.webhook.testResult">
): TestResultMessage => {
  if (ok) {
    return {
      tone: "success",
      title: t("success", { code: responseCode ?? UNKNOWN_RESPONSE_CODE }),
      description: null,
    };
  }

  if (typeof responseCode !== "number") {
    return {
      tone: "destructive",
      title: t("unreachable"),
      description: error ?? null,
    };
  }

  return {
    tone: "destructive",
    title: t("errorResponse", { code: responseCode }),
    description: error ?? null,
  };
};
