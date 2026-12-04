import type { ChatAgent, ChatChannel } from "@dashboard/types";

export const getActiveChannels = (channels: ChatChannel[]): ChatChannel[] =>
  channels.filter((channel) => channel.status === "active");

export const getConnectedChannels = (channels: ChatChannel[]): ChatChannel[] =>
  channels.filter((channel) => channel.status !== "pending");

export const isChatAgentActive = (agent: ChatAgent): boolean => agent.status === "active";

export const getToggleChannels = (agent: ChatAgent): ChatChannel[] => {
  const targetStatus = isChatAgentActive(agent) ? "active" : "disabled";
  return agent.channels.filter((channel) => channel.status === targetStatus);
};

export const isAgentLimitReached = (total: number, maxAgents: number): boolean =>
  maxAgents > 0 && total >= maxAgents;
