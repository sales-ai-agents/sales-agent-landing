"use client";

import { AlertTriangle, CreditCard, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { SectionCard } from "@/components/dashboard";
import { Button } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useDeletePaymentMethod } from "@dashboard/hooks";
import type { BillingPaymentMethodResponse } from "@dashboard/types";

interface PaymentMethodSectionProps {
  data?: BillingPaymentMethodResponse;
  isLoading: boolean;
  isError: boolean;
  isTrial: boolean;
  onRetry: () => void;
  onSelectPlan: () => void;
}

export const PaymentMethodSection = ({
  data,
  isLoading,
  isError,
  isTrial,
  onRetry,
  onSelectPlan,
}: PaymentMethodSectionProps) => {
  const t = useTranslations("billing");
  const format = useFormatters();
  const deletePaymentMethod = useDeletePaymentMethod();
  const card = data?.card;
  const hasSavedCard = card?.saved === true;

  const handleDetach = () => {
    deletePaymentMethod.mutate(undefined, {
      onSuccess: () => toast.success(t("paymentMethod.detached")),
      onError: (error) => {
        if (error instanceof ApiError && error.code === "no_card") {
          toast.error(t("paymentMethod.noCard"));
          return;
        }
        toast.error(t("paymentMethod.detachFailed"));
      },
    });
  };

  return (
    <SectionCard title={t("paymentMethod.title")}>
      {isLoading ? (
        <div className="border-border text-muted-foreground flex items-center justify-center gap-2 rounded-2xl border p-6 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{t("paymentMethod.loading")}</span>
        </div>
      ) : isError ? (
        <div className="border-destructive/30 bg-destructive/5 flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-destructive h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-destructive text-sm font-medium">{t("paymentMethod.loadError")}</p>
              <p className="text-muted-foreground text-xs">
                {t("paymentMethod.loadErrorDescription")}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t("retry")}
          </Button>
        </div>
      ) : (
        <div className="border-border flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-2xl px-5 py-3",
                hasSavedCard ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              )}
            >
              <CreditCard className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium">
                {hasSavedCard
                  ? [card.brand || t("paymentMethod.cardFallback"), card.masked]
                      .filter(Boolean)
                      .join(" ")
                  : t("paymentMethod.notAdded")}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {hasSavedCard
                  ? [
                      card.saved_at &&
                        t("paymentMethod.savedOn", { date: format.dateShort(card.saved_at) }),
                      t(
                        data?.auto_charge
                          ? "paymentMethod.autoChargeOn"
                          : "paymentMethod.manualCharge"
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ")
                  : t("paymentMethod.savedAfterPayment")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasSavedCard && (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:bg-destructive/10"
                onClick={handleDetach}
                disabled={deletePaymentMethod.isPending}
                aria-busy={deletePaymentMethod.isPending}
              >
                {deletePaymentMethod.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                {t("paymentMethod.detach")}
              </Button>
            )}
            <Button variant="outline" className="px-6" size="sm" onClick={onSelectPlan}>
              {isTrial ? t("choosePlan") : t("paymentMethod.renewPlan")}
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};
