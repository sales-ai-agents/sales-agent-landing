import {
  AGENT_ERROR_MESSAGES,
  CAMPAIGN_ERROR_MESSAGES,
  type ErrorMessageMap,
} from "@/lib/error-messages";
import { pluralizeUk } from "@/lib/utils";
import type {
  AssistantAction,
  AssistantConversation,
  AssistantConversationResponse,
  AssistantMessage,
  AssistantRole,
  AssistantTurnResponse,
} from "./types";

export const ASSISTANT_MESSAGE_MAX_LENGTH = 4000;

const READ_ONLY_TOOL_PREFIXES = ["list_", "get_"] as const;
const CREATE_AGENT_TOOL = "create_agent";
const ACTION_FALLBACK_ERROR = "Не вдалося виконати дію.";
const PENDING_HINT = "Підтвердіть дію кнопками або напишіть «так» чи «ні». Інший текст скасує її.";
const ACTION_ERROR_MESSAGES: ErrorMessageMap = {
  ...AGENT_ERROR_MESSAGES,
  ...CAMPAIGN_ERROR_MESSAGES,
};

export const ASSISTANT_AFFECTED_QUERY_KEYS = [
  ["agents"],
  ["numbers"],
  ["campaigns"],
  ["contacts"],
  ["contact-bases"],
] as const;

export const EMPTY_ASSISTANT_CONVERSATION: AssistantConversation = {
  threadId: null,
  messages: [],
  pending: null,
  dailyLimit: null,
};

const createMessage = (
  id: string,
  role: AssistantRole,
  text: string,
  actions: AssistantAction[] = []
): AssistantMessage => ({ id, role, text, actions });

export const toAssistantConversation = (
  response: AssistantConversationResponse
): AssistantConversation => ({
  threadId: response.thread_id,
  messages: response.messages.map((message, index) =>
    createMessage(`history-${index}`, message.role, message.text)
  ),
  pending: response.pending ?? null,
  dailyLimit: response.daily_limit ?? null,
});

export const appendUserMessage = (
  conversation: AssistantConversation,
  text: string
): AssistantConversation => ({
  ...conversation,
  messages: [...conversation.messages, createMessage(crypto.randomUUID(), "user", text)],
});

export const applyAssistantTurn = (
  conversation: AssistantConversation,
  turn: AssistantTurnResponse
): AssistantConversation => {
  const actions = turn.actions ?? [];
  const hasContent = turn.reply.trim() !== "" || actions.length > 0;
  const reply = createMessage(crypto.randomUUID(), "assistant", turn.reply, actions);

  return {
    ...conversation,
    threadId: turn.thread_id,
    messages: hasContent ? [...conversation.messages, reply] : conversation.messages,
    pending: turn.pending ?? null,
  };
};

const isReadOnlyTool = (tool: string): boolean =>
  READ_ONLY_TOOL_PREFIXES.some((prefix) => tool.startsWith(prefix));

export const hasSuccessfulChange = (actions: AssistantAction[] = []): boolean =>
  actions.some((action) => action.ok && !isReadOnlyTool(action.tool));

export const getComposerHint = (conversation: AssistantConversation): string | undefined => {
  if (conversation.pending) return PENDING_HINT;
  if (conversation.dailyLimit === null) return undefined;

  const noun = pluralizeUk(conversation.dailyLimit, [
    "повідомлення",
    "повідомлення",
    "повідомлень",
  ]);
  return `Ліміт: ${conversation.dailyLimit} ${noun} на добу.`;
};

export const getActionHref = (action: AssistantAction): string | null => {
  if (!action.ok || action.tool !== CREATE_AGENT_TOOL || action.id === undefined) return null;
  return `/dashboard/agents/${action.id}/edit`;
};

export const getActionErrorMessage = (action: AssistantAction): string => {
  if (!action.error) return ACTION_FALLBACK_ERROR;
  return ACTION_ERROR_MESSAGES[action.error] ?? ACTION_FALLBACK_ERROR;
};
