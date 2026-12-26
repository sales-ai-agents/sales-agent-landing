import type { CallField, CallTypeId } from "@/lib/call-config/schema";

export interface AgentStats {
  total_calls: number;
  meetings: number;
  efficiency_pct: number | null;
  minutes_used: number;
  minutes_share_pct: number | null;
  talk_minutes_saved: number;
}

export type CallDirection = "" | "inbound" | "outbound";

export type CanTestReason =
  | "no_instructions"
  | "minutes_exhausted"
  | "plan_expired"
  | "calls_blocked"
  | "email_not_verified"
  | "daily_limit"
  | null;

export interface Agent {
  id: number;
  revision: number;
  account_id: number;
  name: string;
  voice: string;
  instructions: string;
  report_fields?: string;
  instructions_expanded?: string;
  call_type?: CallTypeId | null;
  call_fields?: CallField[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  call_direction: CallDirection;
  contact_base_id: number;
  contacts_count: number;
  schedule_start: string;
  schedule_end: string;
  working_days: string;
  calls_per_day: number;
  number_id: number;
  number_phone: string;
  can_test: boolean;
  can_test_reason: CanTestReason;
  stats?: AgentStats;
}

export interface AgentDetail extends Agent {
  contact_ids: number[];
}

export interface AgentDetailResponse {
  ok: boolean;
  agent: AgentDetail;
}

export interface AgentsResponse {
  ok: boolean;
  agents: Agent[];
}

export interface AgentConfigParams {
  report_fields?: string;
  call_type?: CallTypeId | null;
  call_fields?: CallField[];
  call_direction?: "inbound" | "outbound";
  contact_ids?: number[];
  contact_base_id?: number;
  schedule_start?: string;
  schedule_end?: string;
  working_days?: string[];
  calls_per_day?: number;
  number_id?: number;
}

export interface CreateAgentParams extends AgentConfigParams {
  name: string;
  voice?: string;
  instructions?: string;
}

export interface CreateAgentResponse {
  ok: boolean;
  id: number;
  contacts_count: number;
}

export interface UpdateAgentParams extends AgentConfigParams {
  name?: string;
  voice?: string;
  instructions?: string;
  is_active?: boolean;
}

export interface UpdateAgentResponse {
  ok: boolean;
  agent: Agent;
}

export interface TestCallParams {
  phone: string;
  report_fields?: string;
  agent_id?: number;
  name?: string;
  voice?: string;
  instructions?: string;
  call_type?: CallTypeId;
  call_fields?: CallField[];
}

export interface Voice {
  key: string;
  name: string;
  gender: "male" | "female";
  lang: string;
  label: string;
  sample_url?: string;
  sample_text?: string;
}

export type AgentTemplateIcon = "calendar" | "package" | "trending-up";

export interface AgentTemplate {
  id: string;
  title: string;
  subtitle: string;
  icon: AgentTemplateIcon;
  call_direction: Exclude<CallDirection, "">;
  instructions: string;
  report_fields: string;
  tips: string[];
}

export interface AgentTemplatesResponse {
  ok: boolean;
  templates: AgentTemplate[];
  placeholder_pattern: string;
  instructions_max: number;
  report_fields_max: number;
  report_fields_label: string;
  report_fields_hint: string;
}

export interface FillFromSiteParams {
  url: string;
  template_id: string;
}

export interface FillFromSiteResponse {
  ok: boolean;
  template_id: string;
  instructions: string;
  report_fields: string;
  call_direction: Exclude<CallDirection, "">;
  company: string;
  facts: string[];
  missing: string[];
  pages: string[];
}

export interface VoicesResponse {
  ok: boolean;
  voices: Voice[];
}
