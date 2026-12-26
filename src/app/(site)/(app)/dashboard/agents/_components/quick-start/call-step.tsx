"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { SectionCard } from "@/components/dashboard";
import { Button } from "@/components/ui";
import { useApiErrorToast, useMe } from "@/lib/hooks";
import { useBillingPlans, useCreateAgent } from "@dashboard/hooks";
import type { AgentTemplate } from "@dashboard/types";
import { VoicePicker } from "../voice-picker";
import { buildCreateParams } from "./agent-params";
import { ConfirmEmailNotice } from "./confirm-email-notice";
import { useQuickStartStore } from "./quick-start-store";
import { TestCallForm } from "./test-call-form";
import type { QuickStartControl } from "./use-quick-start";

interface CallStepProps {
  quickStart: QuickStartControl;
  template: AgentTemplate;
  checkFields: () => boolean;
}

export const CallStep = ({ quickStart, template, checkFields }: CallStepProps) => {
  const t = useTranslations("quickStart.call");
  const showApiError = useApiErrorToast();
  const { data: account } = useMe();
  const { data: billing } = useBillingPlans();
  const { voices, voice, company, instructions, reportFields, update } = quickStart;
  const clearDraft = useQuickStartStore((state) => state.clear);
  const createAgent = useCreateAgent("quick_start");
  const [hasCalled, setHasCalled] = useState(false);
  // The API refuses test calls only for trial accounts with an unconfirmed email.
  const needsEmailConfirmation = account?.email_verified === false && billing?.current === "trial";

  // `mutate` callbacks would be dropped: the refreshed agents list unmounts this screen first.
  const handleSave = async (): Promise<void> => {
    if (!checkFields()) return;
    try {
      await createAgent.mutateAsync(
        buildCreateParams({ template, voice, company, instructions, reportFields })
      );
      clearDraft();
      toast.success(t("saved"));
    } catch (error) {
      showApiError(error, "agent");
    }
  };

  return (
    <SectionCard title={t("title")} contentClassName="flex flex-col gap-6">
      <VoicePicker
        label={t("voiceLabel")}
        voices={voices}
        value={voice?.key ?? ""}
        onChange={(key) => update({ voice: key })}
      />
      {needsEmailConfirmation ? (
        <ConfirmEmailNotice email={account.email} />
      ) : (
        <TestCallForm
          quickStart={quickStart}
          template={template}
          onBeforeCall={checkFields}
          onCalled={() => setHasCalled(true)}
        />
      )}
      <div className="border-border flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-sm">{t("saveHint")}</p>
        <Button
          type="button"
          size="lg"
          variant={hasCalled ? "default" : "outline"}
          disabled={createAgent.isPending}
          onClick={handleSave}
        >
          {createAgent.isPending ? t("saving") : t("save")}
        </Button>
      </div>
    </SectionCard>
  );
};
