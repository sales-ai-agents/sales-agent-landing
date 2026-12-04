"use client";

import type { UseFormReturn } from "react-hook-form";

import { Input, Label } from "@/components/ui";
import { useChatTemplates } from "@dashboard/hooks";
import {
  CHAT_AGENT_NAME_MAX_LENGTH,
  chatAgentContentSchema,
  type ChatAgentContentFormData,
} from "../../../_lib/chat-agent-schema";
import { TelegramConnect } from "../../../_components/telegram-connect/telegram-connect";

interface StepConnectProps {
  form: UseFormReturn<ChatAgentContentFormData>;
  agentId: number | null;
  ensureAgentId: () => Promise<number>;
}

export const StepConnect = ({ form, agentId, ensureAgentId }: StepConnectProps) => {
  const {
    register,
    watch,
    formState: { errors },
  } = form;
  const { data: templateData } = useChatTemplates();
  const canConnect = chatAgentContentSchema.shape.name.safeParse(watch("name")).success;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">Ім&apos;я і ваш Telegram</h2>
        <p className="text-muted-foreground mt-1 max-w-lg text-sm">
          Агент відповідатиме клієнтам у Telegram. Номер і голос не потрібні.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="text-agent-name">Ім&apos;я агента</Label>
        <Input
          id="text-agent-name"
          placeholder="напр., Ліза"
          maxLength={templateData?.name_max ?? CHAT_AGENT_NAME_MAX_LENGTH}
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        {errors.name ? (
          <p className="text-destructive text-sm">{errors.name.message}</p>
        ) : (
          <p className="text-muted-foreground text-xs">Так агент представлятиметься клієнтам</p>
        )}
      </div>
      <TelegramConnect agentId={agentId} canConnect={canConnect} ensureAgentId={ensureAgentId} />
    </div>
  );
};
