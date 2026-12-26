"use client";

import { useTranslations } from "next-intl";

import { Input } from "@/components/ui";
import { cn } from "@/lib/utils";
import { getFieldInputId, type TemplateField } from "../../_lib/template-draft";
import { getFieldLabel } from "../../_lib/template-groups";

const HOURS_HINT = /годин|hours/i;
const HOURS_EXAMPLE = /\d/;

interface TemplateFieldInputProps {
  field: TemplateField;
  isInvalid?: boolean;
  className?: string;
  onChange: (value: string) => void;
}

export const TemplateFieldInput = ({
  field,
  isInvalid = false,
  className,
  onChange,
}: TemplateFieldInputProps) => {
  const t = useTranslations("templateFields");
  const label = getFieldLabel(field);
  const needsHoursExample = HOURS_HINT.test(field.hint) && !HOURS_EXAMPLE.test(label);

  return (
    <Input
      id={getFieldInputId(field.id)}
      value={field.value}
      aria-label={label}
      aria-invalid={isInvalid}
      placeholder={needsHoursExample ? t("hoursExample") : label}
      onChange={(event) => onChange(event.target.value)}
      className={cn("aria-invalid:border-destructive", className)}
    />
  );
};
