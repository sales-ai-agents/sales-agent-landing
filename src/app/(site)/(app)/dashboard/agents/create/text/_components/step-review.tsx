"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { Send } from "lucide-react";

import { Badge } from "@/components/ui";
import { useChatTemplates } from "@dashboard/hooks";
import type { ChatChannel } from "@dashboard/types";
import type { ChatAgentContentFormData } from "../../../_lib/chat-agent-schema";
import { getChannelHandle } from "../../../_lib/text-channel";
import { ChatPreview } from "./chat-preview";

interface StepReviewProps {
  form: UseFormReturn<ChatAgentContentFormData>;
  channels: ChatChannel[];
}

const SummaryRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="border-border flex items-center justify-between gap-4 border-b py-3 last:border-b-0">
    <dt className="text-muted-foreground text-sm">{label}</dt>
    <dd className="text-right text-sm font-semibold">{children}</dd>
  </div>
);

export const StepReview = ({ form, channels }: StepReviewProps) => {
  const t = useTranslations("textAgents.wizard.review");
  const tCommon = useTranslations("common");
  const { name, template, instructions, firstMessage } = form.getValues();
  const { data: templateData } = useChatTemplates();
  const handles = channels.map(getChannelHandle).filter(Boolean);
  const isPaused = channels.length > 0 && channels.every((channel) => channel.status !== "active");
  const templateTitle =
    templateData?.templates.find((item) => item.id === template)?.title ?? t("customTemplate");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("title")}</h2>
        <p className="text-muted-foreground mt-1 text-sm">{t("description")}</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <dl className="bg-muted/50 rounded-2xl px-5 py-2">
            <SummaryRow label={tCommon("fields.name")}>{name}</SummaryRow>
            <SummaryRow label={t("account")}>
              {handles.length > 0 ? (
                <div className="flex flex-wrap justify-end gap-1.5">
                  {handles.map((handle) => (
                    <Badge key={handle} variant="secondary">
                      <Send aria-hidden="true" />@{handle}
                    </Badge>
                  ))}
                </div>
              ) : (
                <Badge variant="muted">{tCommon("status.notConnected")}</Badge>
              )}
            </SummaryRow>
            <SummaryRow label={t("template")}>{templateTitle}</SummaryRow>
            <SummaryRow label={t("instructions")}>
              {t("instructionsLength", { count: instructions.length })}
            </SummaryRow>
          </dl>
          {isPaused && <p className="text-warning text-sm">{t("pausedNote")}</p>}
          {handles.length > 0 && (
            <div className="border-border flex gap-3 rounded-2xl border p-4">
              <span className="bg-primary/10 text-primary grid size-9 shrink-0 place-items-center rounded-lg">
                <Send className="size-4" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <b className="text-sm">{t("testTitle")}</b>
                <p className="text-muted-foreground text-xs">
                  {t("testDescription", { handle: handles[0] })}
                </p>
              </div>
            </div>
          )}
        </div>
        <ChatPreview title={handles[0] ?? name} firstMessage={firstMessage} />
      </div>
    </div>
  );
};
