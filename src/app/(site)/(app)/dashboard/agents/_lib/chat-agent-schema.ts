import { z } from "zod";

import type { Translator } from "@/lib/i18n/types";
import type { ChatAgentInput } from "@dashboard/types";

export const CHAT_AGENT_NAME_MAX_LENGTH = 80;
export const CHAT_INSTRUCTIONS_MAX_LENGTH = 6000;
export const CHAT_FIRST_MESSAGE_MAX_LENGTH = 500;

const CHAT_AGENT_TEMPLATES = ["", "consultant", "support"] as const;

type ChatAgentTranslator = Translator<"textAgents.validation">;
type ValidationTranslator = Translator<"validation">;

export const buildChatAgentContentSchema = (
  t: ChatAgentTranslator,
  tValidation: ValidationTranslator
) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, t("nameRequired"))
      .max(
        CHAT_AGENT_NAME_MAX_LENGTH,
        tValidation("maxLength", { max: CHAT_AGENT_NAME_MAX_LENGTH })
      ),
    template: z.enum(CHAT_AGENT_TEMPLATES),
    instructions: z
      .string()
      .trim()
      .min(1, tValidation("instructionsRequired"))
      .max(
        CHAT_INSTRUCTIONS_MAX_LENGTH,
        tValidation("maxLength", { max: CHAT_INSTRUCTIONS_MAX_LENGTH })
      ),
    firstMessage: z
      .string()
      .trim()
      .min(1, t("firstMessageRequired"))
      .max(
        CHAT_FIRST_MESSAGE_MAX_LENGTH,
        tValidation("maxLength", { max: CHAT_FIRST_MESSAGE_MAX_LENGTH })
      ),
  });

export const buildChatAgentEditSchema = (
  t: ChatAgentTranslator,
  tValidation: ValidationTranslator
) =>
  buildChatAgentContentSchema(t, tValidation).extend({
    bookingAgentId: z.number().int().min(0),
  });

export type ChatAgentContentSchema = ReturnType<typeof buildChatAgentContentSchema>;
export type ChatAgentContentFormData = z.infer<ChatAgentContentSchema>;
export type ChatAgentEditFormData = z.infer<ReturnType<typeof buildChatAgentEditSchema>>;

export const toChatAgentInput = (
  data: ChatAgentContentFormData
): Required<Pick<ChatAgentInput, "name" | "template" | "instructions" | "first_message">> => ({
  name: data.name,
  template: data.template,
  instructions: data.instructions,
  first_message: data.firstMessage,
});

export const toChatAgentEditInput = (data: ChatAgentEditFormData): ChatAgentInput => ({
  ...toChatAgentInput(data),
  booking_agent_id: data.bookingAgentId,
});
