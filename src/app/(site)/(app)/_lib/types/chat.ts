export type ChatChannelKind = "tg_business" | "tg_bot";

export type ChatChannelStatus = "pending" | "active" | "disabled" | "error";

export interface ChatSettings {
  followups: boolean;
  followup_hours: number[];
  notify_owner: boolean;
  owner_pause_hours: number | null;
}

export interface ChatChannel {
  id: number;
  kind: ChatChannelKind;
  status: ChatChannelStatus;
  connected: boolean;
  text_agent_id: number;
  agent_id: number;
  can_reply: boolean;
  tg_username: string;
  bot_username: string;
  settings: ChatSettings;
  last_error?: string;
  created_at: string;
}

export interface ChatUsage {
  bot_replies_this_month: number;
  monthly_reply_cap: number;
}

export interface ChatOverview {
  ok: boolean;
  allowed: boolean;
  required_plan?: string;
  business_available: boolean;
  bot_username?: string;
  channels: ChatChannel[];
  usage?: ChatUsage;
}

export interface ChatBusinessLinkParams {
  text_agent_id?: number;
}

export interface ChatBusinessLink {
  ok: boolean;
  link: string;
  bot_username: string;
  expires_in_min: number;
  steps: string[];
}

export interface ConnectChatBotParams {
  token: string;
  text_agent_id?: number;
}

export interface UpdateChatChannelParams {
  text_agent_id?: number;
  enabled?: boolean;
  settings?: Partial<ChatSettings>;
}

export interface ChatChannelResponse {
  ok: boolean;
  channel: ChatChannel;
}

export interface ChatChannelDeleteResponse {
  ok: boolean;
  hint?: string;
}
