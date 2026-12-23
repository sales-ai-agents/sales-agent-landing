"use client";

import { useTranslations } from "next-intl";
import { MessageCircle, ShieldCheck, type LucideIcon } from "lucide-react";

import { Input, Label, Textarea } from "@/components/ui";
import { useChatTemplates } from "@dashboard/hooks";
import type { ChatAgentTemplate, ChatTemplate, ChatTemplateId } from "@dashboard/types";
import {
  CHAT_FIRST_MESSAGE_MAX_LENGTH,
  CHAT_INSTRUCTIONS_MAX_LENGTH,
} from "../_lib/chat-agent-schema";
import { countPlaceholders } from "../_lib/placeholders";
import { TemplatePicker } from "./template-picker";

interface TextInstructionValues {
  template: ChatAgentTemplate;
  instructions: string;
  firstMessage: string;
}

interface TextInstructionFieldsProps {
  values: TextInstructionValues;
  instructionsError?: string;
  firstMessageError?: string;
  onChange: (values: TextInstructionValues) => void;
}

const TEMPLATE_ICONS: Record<ChatTemplateId, LucideIcon> = {
  consultant: MessageCircle,
  support: ShieldCheck,
};

const DEFAULT_TIPS = ["scope", "details", "handoff"] as const;

const getTemplateIcon = (template: ChatTemplate): LucideIcon => TEMPLATE_ICONS[template.id];

export const TextInstructionFields = ({
  values,
  instructionsError,
  firstMessageError,
  onChange,
}: TextInstructionFieldsProps) => {
  const t = useTranslations("textAgents.instructions");
  const { data: templateData } = useChatTemplates();
  const templates = templateData?.templates ?? [];
  const selectedTemplate = templates.find((template) => template.id === values.template);
  const instructionsMax = templateData?.instructions_max ?? CHAT_INSTRUCTIONS_MAX_LENGTH;
  const firstMessageMax = templateData?.first_message_max ?? CHAT_FIRST_MESSAGE_MAX_LENGTH;
  const unfilled =
    countPlaceholders(values.instructions, templateData?.placeholder_pattern) +
    countPlaceholders(values.firstMessage, templateData?.placeholder_pattern);
  const tips = selectedTemplate?.tips.length
    ? selectedTemplate.tips
    : DEFAULT_TIPS.map((tip) => t(`defaultTips.${tip}`));

  const applyTemplate = (template: ChatTemplate): void => {
    onChange({
      template: template.id,
      instructions: template.instructions,
      firstMessage: template.first_message,
    });
  };

  return (
    <div className="space-y-5">
      {templates.length > 0 && (
        <div className="space-y-2">
          <Label>{t("templateLabel")}</Label>
          <TemplatePicker
            className="sm:grid-cols-2"
            templates={templates}
            selectedId={values.template || null}
            getIcon={getTemplateIcon}
            onSelect={applyTemplate}
          />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="text-agent-instructions">{t("instructionsLabel")}</Label>
        <Textarea
          id="text-agent-instructions"
          rows={8}
          maxLength={instructionsMax}
          value={values.instructions}
          aria-invalid={Boolean(instructionsError)}
          onChange={(event) => onChange({ ...values, instructions: event.target.value })}
        />
        <div className="flex items-center justify-between gap-3">
          {instructionsError ? (
            <p className="text-destructive text-sm">{instructionsError}</p>
          ) : unfilled > 0 ? (
            <p className="text-warning text-sm" aria-live="polite">
              {t("unfilledPlaceholders", { count: unfilled })}
            </p>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground shrink-0 text-xs">
            {values.instructions.length}/{instructionsMax}
          </span>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="text-agent-first-message">{t("firstMessageLabel")}</Label>
        <Input
          id="text-agent-first-message"
          maxLength={firstMessageMax}
          value={values.firstMessage}
          aria-invalid={Boolean(firstMessageError)}
          onChange={(event) => onChange({ ...values, firstMessage: event.target.value })}
        />
        {firstMessageError ? (
          <p className="text-destructive text-sm">{firstMessageError}</p>
        ) : (
          <p className="text-muted-foreground text-xs">{t("firstMessageHint")}</p>
        )}
      </div>
      <div className="bg-primary/5 rounded-lg p-4">
        <p className="text-sm font-medium">{t("tipsTitle")}</p>
        <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-0.5 text-xs">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
