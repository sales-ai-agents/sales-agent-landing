"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useApiErrorToast, useUpdateProfile } from "@/lib/hooks";
import { LOCALE_NATIVE_NAME } from "@/lib/i18n/config";
import { SettingsSection } from "./settings-section";
import type { AgentLanguage } from "@/lib/types";

interface BusinessProps {
  initialCompany: string;
  initialShortName: string;
  initialWebsite: string;
  initialLanguage: AgentLanguage;
}

const LANGUAGE_OPTIONS = ["uk", "en"] as const satisfies readonly AgentLanguage[];

export const Business = ({
  initialCompany,
  initialShortName,
  initialWebsite,
  initialLanguage,
}: BusinessProps) => {
  const t = useTranslations("settings.business");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const [company, setCompany] = useState(initialCompany);
  const [shortName, setShortName] = useState(initialShortName);
  const [website, setWebsite] = useState(initialWebsite);
  const [language, setLanguage] = useState<AgentLanguage>(initialLanguage);

  const updateProfile = useUpdateProfile();

  const handleSave = () => {
    updateProfile.mutate(
      { company, short_name: shortName, website, agent_language: language },
      {
        onSuccess: () => toast.success(t("updated")),
        onError: (err) => showApiError(err, "auth"),
      }
    );
  };

  return (
    <SettingsSection title={t("title")} description={t("description")}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="company-name">{t("companyNameLabel")}</Label>
          <Input
            id="company-name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Calls4U"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="short-name">{t("shortNameLabel")}</Label>
          <Input
            id="short-name"
            value={shortName}
            onChange={(e) => setShortName(e.target.value)}
            placeholder="Calls4U"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="website">{t("websiteLabel")}</Label>
          <Input
            id="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("agentLanguageLabel")}</Label>
          <Select value={language} onValueChange={(val) => setLanguage(val as AgentLanguage)}>
            <SelectTrigger className="w-full">
              <SelectValue>{LOCALE_NATIVE_NAME[language]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {LANGUAGE_OPTIONS.map((option) => (
                <SelectItem key={option} value={option} lang={option}>
                  {LOCALE_NATIVE_NAME[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button className="self-start" onClick={handleSave} disabled={updateProfile.isPending}>
        {updateProfile.isPending ? tStatus("saving") : tActions("saveChanges")}
      </Button>
    </SettingsSection>
  );
};
