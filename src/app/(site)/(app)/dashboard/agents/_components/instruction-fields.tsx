"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { INSTRUCTIONS_MAX_LENGTH } from "@/lib/schemas";
import { useAgentTemplates } from "@dashboard/hooks";
import type { AgentTemplate } from "@dashboard/types";
import { composeTemplate, parseTemplate } from "../_lib/template-draft";
import { getTemplateGroups } from "../_lib/template-groups";
import type { TemplateDraftControl } from "../_lib/use-template-draft";
import { ReportFieldsInput } from "./report-fields-input";
import { InstructionText } from "./template-fields/instruction-text";
import { TemplateFields } from "./template-fields/template-fields";
import { TemplateSource, type TemplateValues } from "./template-source";
import { TemplateTips } from "./template-tips";

interface InstructionFieldsProps {
  template: TemplateDraftControl;
  reportFields: string;
  instructionsError?: string;
  onReportFieldsChange: (reportFields: string) => void;
  onTemplateApply?: (values: TemplateValues) => void;
}

export const InstructionFields = ({
  template,
  reportFields,
  instructionsError,
  onReportFieldsChange,
  onTemplateApply,
}: InstructionFieldsProps) => {
  const t = useTranslations("templateFields");
  const { data } = useAgentTemplates();
  const [selected, setSelected] = useState<AgentTemplate | null>(null);
  const { draft, change } = template;
  const hasFields = getTemplateGroups(draft).length > 0;

  return (
    <div className="space-y-5">
      {onTemplateApply && (
        <TemplateSource selected={selected} onSelect={setSelected} onApply={onTemplateApply} />
      )}
      {hasFields && (
        <div className="space-y-4">
          <p className="text-muted-foreground text-sm">{t("emptyHint")}</p>
          <TemplateFields
            draft={draft}
            showRequired={Boolean(instructionsError)}
            onChange={change}
          />
          {instructionsError && (
            <p className="text-destructive text-sm" role="alert">
              {instructionsError}
            </p>
          )}
        </div>
      )}
      <InstructionText
        value={composeTemplate(draft)}
        maxLength={data?.instructions_max ?? INSTRUCTIONS_MAX_LENGTH}
        error={hasFields ? undefined : instructionsError}
        isCollapsible={hasFields}
        onChange={(text) => change(parseTemplate(text, data?.placeholder_pattern))}
      />
      <ReportFieldsInput value={reportFields} onChange={onReportFieldsChange} />
      {selected && <TemplateTips tips={selected.tips} />}
    </div>
  );
};
