"use client";

import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { Label } from "@/components/ui";
import { toCallTypeId, type CallTypeId } from "@/lib/call-config/schema";
import { FILL_FROM_SITE_KEY, useAgentTemplates } from "@dashboard/hooks";
import type { AgentTemplate, FillFromSiteResponse } from "@dashboard/types";
import { composeTemplate, parseTemplate, type TemplateDraft } from "../_lib/template-draft";
import { addSpareRows, getKnownFacts, mergeEmptyRows } from "../_lib/template-groups";
import { SiteFacts } from "./site-fill/site-facts";
import { SiteFillForm } from "./site-fill/site-fill-form";
import { TemplatePicker } from "./template-picker";

export interface TemplateValues {
  readonly instructions: string;
  readonly reportFields: string;
  readonly callType: CallTypeId | null;
}

interface TemplateSourceProps {
  selected: AgentTemplate | null;
  onSelect: (template: AgentTemplate) => void;
  onApply: (values: TemplateValues) => void;
}

export const TemplateSource = ({ selected, onSelect, onApply }: TemplateSourceProps) => {
  const t = useTranslations("agents.instructionFields");
  const { data } = useAgentTemplates();
  const isFilling = useIsMutating({ mutationKey: FILL_FROM_SITE_KEY }) > 0;
  const [siteUrl, setSiteUrl] = useState("");
  const [facts, setFacts] = useState<string[]>([]);
  const templates = data?.templates ?? [];
  if (templates.length === 0) return null;

  const parse = (text: string): TemplateDraft => parseTemplate(text, data?.placeholder_pattern);

  const apply = (source: AgentTemplate, draft: TemplateDraft, reportFields: string): void =>
    onApply({
      instructions: composeTemplate(mergeEmptyRows(draft)),
      reportFields,
      callType: toCallTypeId(source.id),
    });

  const handleSelect = (next: AgentTemplate): void => {
    onSelect(next);
    setFacts([]);
    apply(next, parse(next.instructions), next.report_fields);
  };

  const handleFilled = (source: AgentTemplate, result: FillFromSiteResponse): void => {
    setFacts(getKnownFacts(result.instructions, source.instructions));
    const draft = addSpareRows(parse(result.instructions), parse(source.instructions));
    apply(source, draft, result.report_fields);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>{t("templateLabel")}</Label>
        <TemplatePicker
          templates={templates}
          selectedId={selected?.id ?? null}
          disabled={isFilling}
          onSelect={handleSelect}
        />
      </div>
      {selected && (
        <SiteFillForm
          key={selected.id}
          templateId={selected.id}
          url={siteUrl}
          onUrlChange={setSiteUrl}
          onFilled={(result) => handleFilled(selected, result)}
        />
      )}
      {facts.length > 0 && <SiteFacts facts={facts} />}
    </div>
  );
};
