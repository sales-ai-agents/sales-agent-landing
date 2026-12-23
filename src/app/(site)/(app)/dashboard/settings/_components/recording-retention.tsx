"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Input, Label } from "@/components/ui";
import { useApiErrorToast, useUpdateProfile } from "@/lib/hooks";

const DEFAULT_RETENTION_DAYS = 90;
const MIN_DAYS = 0;
const MAX_DAYS = 365;

interface RecordingRetentionProps {
  initialDays: number;
}

export const RecordingRetention = ({ initialDays }: RecordingRetentionProps) => {
  const t = useTranslations("settings.callBehaviour.recordingRetention");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const updateProfile = useUpdateProfile();
  const currentDays = updateProfile.data?.account?.recording_retention_days ?? initialDays;
  const [inputValue, setInputValue] = useState(String(currentDays));

  const handleBlur = (): void => {
    const parsed = parseInt(inputValue, 10);

    if (isNaN(parsed) || parsed < MIN_DAYS || parsed > MAX_DAYS) {
      setInputValue(String(currentDays));
      return;
    }

    if (parsed === currentDays) return;

    updateProfile.mutate(
      { recording_retention_days: parsed },
      {
        onSuccess: (data) => {
          const saved = data.account.recording_retention_days ?? DEFAULT_RETENTION_DAYS;
          setInputValue(String(saved));
          toast.success(tStatus("settingsSaved"));
        },
        onError: (err) => {
          setInputValue(String(currentDays));
          showApiError(err, "auth");
        },
      }
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="recording-retention">{t("label")}</Label>
      <Input
        id="recording-retention"
        type="number"
        min={MIN_DAYS}
        max={MAX_DAYS}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleBlur}
        disabled={updateProfile.isPending}
        className="w-32"
        aria-describedby="recording-retention-hint"
      />
      <p id="recording-retention-hint" className="text-muted-foreground text-xs">
        {t("hint")}
      </p>
    </div>
  );
};
