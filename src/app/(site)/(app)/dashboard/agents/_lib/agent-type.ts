export type AgentType = "voice" | "text";

export const parseAgentType = (value: string | string[] | undefined): AgentType =>
  value === "text" ? "text" : "voice";

export const getAgentsHref = (type: AgentType): string =>
  type === "text" ? "/dashboard/agents?type=text" : "/dashboard/agents";
