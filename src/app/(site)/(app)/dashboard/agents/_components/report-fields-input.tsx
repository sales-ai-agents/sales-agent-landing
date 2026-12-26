"use client";

import { useTranslations } from "next-intl";

import { Label, Textarea } from "@/components/ui";
import { REPORT_FIELDS_MAX_LENGTH } from "@/lib/schemas";
import { useAgentTemplates } from "@dashboard/hooks";

const REPORT_FIELDS_ID = "report-fields";

interface ReportFieldsInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const ReportFieldsInput = ({ value, onChange }: ReportFieldsInputProps) => {
  const t = useTranslations("agents.instructionFields");
  const { data } = useAgentTemplates();
  const maxLength = data?.report_fields_max ?? REPORT_FIELDS_MAX_LENGTH;

  return (
    <div className="space-y-2">
      <Label htmlFor={REPORT_FIELDS_ID}>
        {data?.report_fields_label ?? t("reportFieldsLabel")}
      </Label>
      <Textarea
        id={REPORT_FIELDS_ID}
        rows={2}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground text-xs">{data?.report_fields_hint}</p>
        <span className="text-muted-foreground shrink-0 text-xs">
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
};
