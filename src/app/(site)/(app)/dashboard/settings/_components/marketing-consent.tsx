"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Switch } from "@/components/ui";
import { useApiErrorToast, useUpdateMarketingConsent } from "@/lib/hooks";
import { SettingsSection } from "./settings-section";

interface MarketingConsentSectionProps {
  initialGranted: boolean;
}

export const MarketingConsent = ({ initialGranted }: MarketingConsentSectionProps) => {
  const t = useTranslations("settings.marketingConsent");
  const showApiError = useApiErrorToast();
  const updateConsent = useUpdateMarketingConsent();
  const granted = updateConsent.data?.granted ?? initialGranted;

  const handleToggle = (value: boolean): void => {
    updateConsent.mutate(
      { granted: value },
      {
        onSuccess: (data) => {
          toast.success(data.granted ? t("subscribed") : t("unsubscribed"));
        },
        onError: (error) => showApiError(error),
      }
    );
  };

  return (
    <SettingsSection title={t("title")} description={t("description")}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">{t("label")}</p>
          <p className="text-muted-foreground text-xs">{t("hint")}</p>
        </div>
        <Switch
          checked={granted}
          onCheckedChange={handleToggle}
          disabled={updateConsent.isPending}
          aria-label={t("switchLabel")}
        />
      </div>
    </SettingsSection>
  );
};
