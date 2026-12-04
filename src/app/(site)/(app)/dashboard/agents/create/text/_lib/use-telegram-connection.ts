import { useChat, useChatAgent } from "@dashboard/hooks";
import type { ChatChannel } from "@dashboard/types";
import { getActiveChannels } from "../../../_lib/chat-agent";

interface TelegramConnection {
  activeChannels: ChatChannel[];
  isReady: boolean;
}

export const useTelegramConnection = (agentId: number | null): TelegramConnection => {
  const { data: chat } = useChat();
  const { data: agent } = useChatAgent(agentId);
  const activeChannels = getActiveChannels(agent?.channels ?? []);
  const isRequired = chat?.allowed ?? true;

  return { activeChannels, isReady: !isRequired || activeChannels.length > 0 };
};
