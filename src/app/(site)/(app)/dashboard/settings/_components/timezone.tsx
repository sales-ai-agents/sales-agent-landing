"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Label,
} from "@/components/ui";
import { useApiErrorToast, useUpdateProfile } from "@/lib/hooks";
import { SettingsSection } from "./settings-section";
import { buildTimezoneOptions, canonicalizeTimezone, type TimezoneOption } from "@/lib/timezones";

const DEFAULT_TIMEZONE = "Europe/Kyiv";

interface TimezoneProps {
  initialTimezone: string | null;
}

export const Timezone = ({ initialTimezone }: TimezoneProps) => {
  const t = useTranslations("settings.timezone");
  const showApiError = useApiErrorToast();
  const options = useMemo(() => buildTimezoneOptions(), []);
  const updateProfile = useUpdateProfile();

  const [selected, setSelected] = useState<TimezoneOption | null>(() => {
    const canonical = canonicalizeTimezone(initialTimezone ?? DEFAULT_TIMEZONE);
    return options.find((option) => option.value === canonical) ?? null;
  });

  const handleValueChange = (option: TimezoneOption | null) => {
    if (!option) return;
    setSelected(option);
    updateProfile.mutate(
      { timezone: option.value },
      {
        onSuccess: () => toast.success(t("updated")),
        onError: (err) => showApiError(err, "auth"),
      }
    );
  };

  return (
    <SettingsSection title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="timezone">{t("label")}</Label>
        <Combobox
          items={options}
          value={selected}
          onValueChange={handleValueChange}
          itemToStringLabel={(option) => option.label}
          itemToStringValue={(option) => option.value}
          disabled={updateProfile.isPending}
        >
          <ComboboxInput id="timezone" placeholder={t("searchPlaceholder")} />
          <ComboboxContent>
            <ComboboxEmpty>{t("empty")}</ComboboxEmpty>
            <ComboboxList>
              {(option: TimezoneOption) => (
                <ComboboxItem key={option.value} value={option}>
                  {option.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <p className="text-muted-foreground text-xs">{t("hint")}</p>
      </div>
    </SettingsSection>
  );
};
