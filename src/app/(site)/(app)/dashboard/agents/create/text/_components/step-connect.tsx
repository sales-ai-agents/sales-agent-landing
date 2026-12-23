"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";

import { Input, Label } from "@/components/ui";
import { useChatTemplates } from "@dashboard/hooks";
import {
  CHAT_AGENT_NAME_MAX_LENGTH,
  type ChatAgentContentFormData,
} from "../../../_lib/chat-agent-schema";
import { TelegramConnect } from "../../../_components/telegram-connect/telegram-connect";

interface StepConnectProps {
  form: UseFormReturn<ChatAgentContentFormData>;
  agentId: number | null;
  canConnect: boolean;
  ensureAgentId: () => Promise<number>;
}

export const StepConnect = ({ form, agentId, canConnect, ensureAgentId }: StepConnectProps) => {
  const t = useTranslations("textAgents");
  const {
    register,
    formState: { errors },
  } = form;
  const { data: templateData } = useChatTemplates();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("wizard.connect.title")}</h2>
        <p className="text-muted-foreground mt-1 max-w-lg text-sm">
          {t("wizard.connect.description")}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="text-agent-name">{t("nameLabel")}</Label>
        <Input
          id="text-agent-name"
          placeholder={t("wizard.connect.namePlaceholder")}
          maxLength={templateData?.name_max ?? CHAT_AGENT_NAME_MAX_LENGTH}
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        {errors.name ? (
          <p className="text-destructive text-sm">{errors.name.message}</p>
        ) : (
          <p className="text-muted-foreground text-xs">{t("wizard.connect.nameHint")}</p>
        )}
      </div>
      <TelegramConnect agentId={agentId} canConnect={canConnect} ensureAgentId={ensureAgentId} />
    </div>
  );
};
