"use client";

import { useTranslations } from "next-intl";

import { SectionCard } from "@/components/dashboard";
import { SiteFacts } from "../site-fill/site-facts";
import { InstructionText } from "../template-fields/instruction-text";
import { TemplateFields } from "../template-fields/template-fields";
import { composeTemplate, type TemplateDraft } from "../../_lib/template-draft";
import type { QuickStartControl } from "./use-quick-start";

interface DetailsStepProps {
  quickStart: QuickStartControl;
  draft: TemplateDraft;
  showRequired: boolean;
}

export const DetailsStep = ({ quickStart, draft, showRequired }: DetailsStepProps) => {
  const t = useTranslations("quickStart.details");
  const { data, instructionsMax, update, changeText } = quickStart;

  return (
    <SectionCard title={t("title")} contentClassName="flex flex-col gap-6">
      {data.facts.length > 0 && <SiteFacts facts={data.facts} />}
      <p className="text-muted-foreground -mb-2 text-sm">{t("description")}</p>
      <TemplateFields
        draft={draft}
        showRequired={showRequired}
        onChange={(next) => update({ draft: next })}
      />
      <InstructionText
        isCollapsible
        value={composeTemplate(draft)}
        maxLength={instructionsMax}
        onChange={changeText}
      />
    </SectionCard>
  );
};
