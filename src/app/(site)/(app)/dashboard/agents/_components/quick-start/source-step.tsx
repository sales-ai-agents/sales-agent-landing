"use client";

import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { SectionCard } from "@/components/dashboard";
import { Button } from "@/components/ui";
import { FILL_FROM_SITE_KEY } from "@dashboard/hooks";
import type { AgentTemplate, FillFromSiteResponse } from "@dashboard/types";
import { SiteFillForm } from "../site-fill/site-fill-form";
import { TemplatePicker } from "../template-picker";
import { ReplaceDraftDialog } from "./replace-draft-dialog";
import type { QuickStartControl } from "./use-quick-start";

interface SourceStepProps {
  quickStart: QuickStartControl;
  template: AgentTemplate;
  onFilled: () => void;
}

export const SourceStep = ({ quickStart, template, onFilled }: SourceStepProps) => {
  const t = useTranslations("quickStart.source");
  const { templates, data, hasEdits, update, selectTemplate, startManually, applySite } =
    quickStart;
  const [pendingTemplate, setPendingTemplate] = useState<AgentTemplate | null>(null);
  const isFilling = useIsMutating({ mutationKey: FILL_FROM_SITE_KEY }) > 0;

  const handleSelect = (next: AgentTemplate): void => {
    if (next.id === template.id) return;
    if (hasEdits) setPendingTemplate(next);
    else selectTemplate(next);
  };

  const confirmReplace = (): void => {
    if (pendingTemplate) selectTemplate(pendingTemplate);
    setPendingTemplate(null);
  };

  const handleFilled = (result: FillFromSiteResponse): void => {
    onFilled();
    applySite(result);
  };

  const handleManualStart = (): void => {
    onFilled();
    startManually();
  };

  return (
    <SectionCard title={t("title")} contentClassName="flex flex-col gap-6">
      <TemplatePicker
        templates={templates}
        selectedId={template.id}
        disabled={isFilling}
        onSelect={handleSelect}
      />
      <SiteFillForm
        key={template.id}
        templateId={template.id}
        url={data.siteUrl}
        onUrlChange={(siteUrl) => update({ siteUrl })}
        onFilled={handleFilled}
      />
      {!data.draft && (
        <div className="border-border flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-sm">{t("noSite")}</p>
          <Button type="button" variant="outline" disabled={isFilling} onClick={handleManualStart}>
            {t("manual")}
          </Button>
        </div>
      )}
      <ReplaceDraftDialog
        isOpen={pendingTemplate !== null}
        onConfirm={confirmReplace}
        onCancel={() => setPendingTemplate(null)}
      />
    </SectionCard>
  );
};
