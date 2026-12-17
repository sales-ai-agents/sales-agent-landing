export type AssistantRole = "user" | "assistant";

export interface AssistantPendingDetail {
  key: string;
  label: string;
  value: string;
}

export interface AssistantPending {
  id: string;
  tool: string;
  title: string;
  details: AssistantPendingDetail[];
}

export interface AssistantAction {
  tool: string;
  title: string;
  ok: boolean;
  id?: number;
  error?: string;
}

export interface AssistantHistoryMessage {
  role: AssistantRole;
  text: string;
}

export interface AssistantConversationResponse {
  ok: boolean;
  thread_id: number | null;
  messages: AssistantHistoryMessage[];
  pending?: AssistantPending | null;
  daily_limit?: number;
}

export interface AssistantTurnResponse {
  ok: boolean;
  thread_id: number;
  reply: string;
  actions?: AssistantAction[];
  pending?: AssistantPending | null;
}

export interface SendAssistantMessageParams {
  message: string;
  thread_id?: number;
}

export interface ConfirmAssistantActionParams {
  thread_id: number;
  pending_id: string;
  approve: boolean;
}

export interface ResetAssistantResponse {
  ok: boolean;
  removed: number;
}

export interface AssistantMessage {
  id: string;
  role: AssistantRole;
  text: string;
  actions: AssistantAction[];
}

export interface AssistantConversation {
  threadId: number | null;
  messages: AssistantMessage[];
  pending: AssistantPending | null;
  dailyLimit: number | null;
}
