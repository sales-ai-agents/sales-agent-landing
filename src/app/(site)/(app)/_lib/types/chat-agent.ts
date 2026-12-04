import type { ChatChannel } from "./chat";

export type ChatTemplateId = "consultant" | "support";

export type ChatAgentTemplate = "" | ChatTemplateId;

export type ChatAgentStatus = "active" | "inactive";

export interface ChatSeriesPoint {
  date: string;
  conversations: number;
  bot_replies: number;
}

export interface ChatStats {
  days: number;
  conversations: number;
  conversations_total: number;
  leads: number;
  bookings: number;
  converted: number;
  efficiency_pct: number;
  time_saved_min: number;
  handoffs: number;
  messages_in: number;
  bot_replies: number;
  owner_replies: number;
  unanswered: number;
  avg_first_reply_sec: number | null;
  series?: ChatSeriesPoint[];
}

export interface ChatAgent {
  id: number;
  kind: "text";
  name: string;
  template: ChatAgentTemplate;
  instructions: string;
  first_message: string;
  booking_agent_id: number;
  status: ChatAgentStatus;
  channels: ChatChannel[];
  stats?: ChatStats;
  created_at: string;
  updated_at: string;
}

export interface ChatAgentsResponse {
  ok: boolean;
  items: ChatAgent[];
  total: number;
  allowed: boolean;
  max_agents: number;
}

export interface ChatAgentResponse {
  ok: boolean;
  agent: ChatAgent;
}

export interface ChatAgentInput {
  name?: string;
  template?: ChatAgentTemplate;
  instructions?: string;
  first_message?: string;
  booking_agent_id?: number;
}

export interface CreateChatAgentParams extends ChatAgentInput {
  name: string;
}

export interface ChatAgentDeleteResponse {
  ok: boolean;
  hint?: string;
}

export interface ChatTemplate {
  id: ChatTemplateId;
  title: string;
  subtitle: string;
  icon: string;
  instructions: string;
  first_message: string;
  tips: string[];
}

export interface ChatTemplatesResponse {
  ok: boolean;
  templates: ChatTemplate[];
  placeholder_pattern: string;
  name_max: number;
  instructions_max: number;
  first_message_max: number;
  minutes_per_reply: number;
}
