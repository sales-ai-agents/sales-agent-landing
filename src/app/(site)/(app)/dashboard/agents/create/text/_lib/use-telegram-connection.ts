import { useChat, useChatAgent } from "@dashboard/hooks";
import type { ChatChannel } from "@dashboard/types";
import { getConnectedChannels, hasUsableChannel } from "../../../_lib/chat-agent";

interface TelegramConnection {
  channels: ChatChannel[];
  isReady: boolean;
}

export const useTelegramConnection = (agentId: number | null): TelegramConnection => {
  const { data: chat } = useChat();
  const { data: agent } = useChatAgent(agentId);
  const channels = getConnectedChannels(agent?.channels ?? []);
  const isRequired = chat?.allowed ?? true;

  return { channels, isReady: !isRequired || hasUsableChannel(channels) };
};
