"use client";

import { useTranslations } from "next-intl";

import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useInterfaceLanguage } from "@/lib/hooks";
import { APP_LOCALES, isAppLocale, LOCALE_NATIVE_NAME } from "@/lib/i18n/config";
import { SettingsSection } from "./settings-section";

const SELECT_ID = "interface-language";

export const InterfaceLanguage = () => {
  const t = useTranslations("interfaceLanguage");
  const { locale, isSwitching, changeLocale } = useInterfaceLanguage();

  const handleValueChange = (value: string | null) => {
    if (isAppLocale(value)) changeLocale(value);
  };

  return (
    <SettingsSection title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-2">
        <Label htmlFor={SELECT_ID}>{t("label")}</Label>
        <Select value={locale} onValueChange={handleValueChange} disabled={isSwitching}>
          <SelectTrigger id={SELECT_ID} className="w-full sm:w-72">
            <SelectValue>{LOCALE_NATIVE_NAME[locale]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {APP_LOCALES.map((option) => (
              <SelectItem key={option} value={option} lang={option}>
                {LOCALE_NATIVE_NAME[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-muted-foreground text-xs">{t("hint")}</p>
      </div>
    </SettingsSection>
  );
};
