"use client";

import { useTranslations } from "next-intl";

import { Label, RadioGroup, RadioGroupItem } from "@/components/ui";
import type { CrmPushMode } from "@dashboard/types";
import { CRM_PUSH_MODES } from "../../_lib/crm-providers";

interface CrmPushOptionsProps {
  value: CrmPushMode;
  disabled: boolean;
  onChange: (value: CrmPushMode) => void;
}

export const CrmPushOptions = ({ value, disabled, onChange }: CrmPushOptionsProps) => {
  const t = useTranslations("integrations.crm.push");

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{t("legend")}</legend>
      <RadioGroup
        value={value}
        disabled={disabled}
        onValueChange={(next) => onChange(next as CrmPushMode)}
        className="gap-2"
      >
        {CRM_PUSH_MODES.map((mode) => (
          <Label
            key={mode}
            htmlFor={`crm-push-${mode}`}
            className="flex cursor-pointer items-start gap-2 text-sm font-normal"
          >
            <RadioGroupItem id={`crm-push-${mode}`} value={mode} className="mt-0.5" />
            <span>
              <span className="font-semibold">{t(`options.${mode}.title`)}</span> —{" "}
              {t(`options.${mode}.description`)}
            </span>
          </Label>
        ))}
      </RadioGroup>
    </fieldset>
  );
};
