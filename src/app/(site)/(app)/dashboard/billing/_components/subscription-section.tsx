"use client";

import { Info, Loader2, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { SectionCard } from "@/components/dashboard";
import { Alert, AlertDescription, Switch } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useErrorMessages, useFormatters } from "@/lib/hooks";
import type { Formatters } from "@/lib/i18n/formatters";
import type { Translator } from "@/lib/i18n/types";
import { useAutoRenew } from "@dashboard/hooks";
import type { AutoRenewState } from "@dashboard/types";

interface SubscriptionSectionProps {
  autoRenew: AutoRenewState;
  expiresAt: string | null;
}

export const SubscriptionSection = ({ autoRenew, expiresAt }: SubscriptionSectionProps) => {
  const t = useTranslations("billing.subscription");
  const format = useFormatters();
  const errorMessages = useErrorMessages();
  const mutation = useAutoRenew();
  const isEnabled = autoRenew.auto_renew;

  const handleToggle = (enabled: boolean) => {
    mutation.mutate(
      { enabled },
      {
        onSuccess: () => toast.success(t(enabled ? "enabledToast" : "disabledToast")),
        onError: (error) => {
          const message =
            error instanceof ApiError ? errorMessages.fromError(error) : t("updateFailed");
          toast.error(message);
        },
      }
    );
  };

  return (
    <SectionCard title={t("title")}>
      <div className="border-border flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="bg-muted text-muted-foreground flex shrink-0 items-center justify-center rounded-2xl px-5 py-3">
            <RefreshCw className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-medium">{isEnabled ? t("enabled") : t("disabled")}</p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {buildDescription(autoRenew, expiresAt, t, format)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {mutation.isPending && (
            <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <Switch
            checked={isEnabled}
            onCheckedChange={handleToggle}
            disabled={mutation.isPending}
            aria-label={t("switchLabel")}
          />
        </div>
      </div>

      {!autoRenew.auto_charge && (
        <Alert variant="info" className="mt-4">
          <Info aria-hidden="true" />
          <AlertDescription>
            {isEnabled ? t("cardPendingNote") : t("manualPaymentNote")}
          </AlertDescription>
        </Alert>
      )}
    </SectionCard>
  );
};

const buildDescription = (
  autoRenew: AutoRenewState,
  expiresAt: string | null,
  t: Translator<"billing.subscription">,
  format: Formatters
): string => {
  if (autoRenew.auto_charge && autoRenew.next_charge_at) {
    return t("nextCharge", {
      date: format.dateShort(autoRenew.next_charge_at),
      period: autoRenew.auto_renew_period,
    });
  }

  if (expiresAt) {
    return t("activeUntil", { date: format.dateShort(expiresAt) });
  }

  return t("renewsAutomatically");
};
