"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Separator, Switch } from "@/components/ui";
import { useApiErrorToast, useUpdateProfile } from "@/lib/hooks";
import { SettingsSection } from "./settings-section";
import { RecordingRetention } from "./recording-retention";

interface CallBehaviorProps {
  initialAiDisclosure: boolean;
  initialRecordNotice: boolean;
  initialRecordingRetentionDays: number;
}

export const CallBehavior = ({
  initialAiDisclosure,
  initialRecordNotice,
  initialRecordingRetentionDays,
}: CallBehaviorProps) => {
  const t = useTranslations("settings.callBehaviour");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const updateProfile = useUpdateProfile();

  const aiDisclosure = updateProfile.data?.account?.ai_disclosure_upfront ?? initialAiDisclosure;
  const recordNotice = updateProfile.data?.account?.record_notice ?? initialRecordNotice;

  const handleAiDisclosureChange = (value: boolean): void => {
    updateProfile.mutate(
      { ai_disclosure_upfront: value },
      {
        onSuccess: () => toast.success(tStatus("settingsSaved")),
        onError: (err) => showApiError(err, "auth"),
      }
    );
  };

  const handleRecordNoticeChange = (value: boolean): void => {
    updateProfile.mutate(
      { record_notice: value },
      {
        onSuccess: () => toast.success(tStatus("settingsSaved")),
        onError: (err) => showApiError(err, "auth"),
      }
    );
  };

  return (
    <SettingsSection title={t("title")} description={t("description")}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">{t("aiDisclosure.title")}</p>
          <p className="text-muted-foreground text-xs">{t("aiDisclosure.description")}</p>
        </div>
        <Switch
          checked={aiDisclosure}
          onCheckedChange={handleAiDisclosureChange}
          disabled={updateProfile.isPending}
          aria-label={t("aiDisclosure.switchLabel")}
        />
      </div>
      <Separator />
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">{t("recordNotice.title")}</p>
          <p className="text-muted-foreground text-xs">{t("recordNotice.description")}</p>
        </div>
        <Switch
          checked={recordNotice}
          onCheckedChange={handleRecordNoticeChange}
          disabled={updateProfile.isPending}
          aria-label={t("recordNotice.title")}
        />
      </div>
      <Separator />
      <RecordingRetention initialDays={initialRecordingRetentionDays} />
    </SettingsSection>
  );
};
