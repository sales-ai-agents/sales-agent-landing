import { z } from "zod";

import type { ChatAgentInput } from "@dashboard/types";

export const CHAT_AGENT_NAME_MAX_LENGTH = 80;
export const CHAT_INSTRUCTIONS_MAX_LENGTH = 6000;
export const CHAT_FIRST_MESSAGE_MAX_LENGTH = 500;

const CHAT_AGENT_TEMPLATES = ["", "consultant", "support"] as const;

export const chatAgentContentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ім'я агента обов'язкове")
    .max(CHAT_AGENT_NAME_MAX_LENGTH, `Максимум ${CHAT_AGENT_NAME_MAX_LENGTH} символів`),
  template: z.enum(CHAT_AGENT_TEMPLATES),
  instructions: z
    .string()
    .trim()
    .min(1, "Інструкції обов'язкові")
    .max(CHAT_INSTRUCTIONS_MAX_LENGTH, `Максимум ${CHAT_INSTRUCTIONS_MAX_LENGTH} символів`),
  firstMessage: z
    .string()
    .trim()
    .min(1, "Додайте перше повідомлення")
    .max(CHAT_FIRST_MESSAGE_MAX_LENGTH, `Максимум ${CHAT_FIRST_MESSAGE_MAX_LENGTH} символів`),
});

export const chatAgentEditSchema = chatAgentContentSchema.extend({
  bookingAgentId: z.number().int().min(0),
});

export type ChatAgentContentFormData = z.infer<typeof chatAgentContentSchema>;
export type ChatAgentEditFormData = z.infer<typeof chatAgentEditSchema>;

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
