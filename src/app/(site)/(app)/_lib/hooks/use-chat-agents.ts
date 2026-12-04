import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { API_ENDPOINTS, apiUrl } from "@/lib/api-config";
import type {
  ChatAgent,
  ChatAgentDeleteResponse,
  ChatAgentInput,
  ChatAgentResponse,
  ChatAgentsResponse,
  ChatChannel,
  ChatChannelResponse,
  CreateChatAgentParams,
} from "@dashboard/types";
import { chatKeys } from "./use-chat";

interface SetChatAgentEnabledParams {
  channels: ChatChannel[];
  enabled: boolean;
}

export const useChatAgents = (days?: number) => {
  return useQuery<ChatAgentsResponse>({
    queryKey: chatKeys.agents(days),
    queryFn: () => apiGet<ChatAgentsResponse>(apiUrl.chatAgents(days)),
  });
};

export const useChatAgent = (
  id: number | string | null,
  refetchInterval: number | false = false
) => {
  return useQuery<ChatAgent>({
    queryKey: chatKeys.agent(id ?? ""),
    queryFn: async () => {
      const data = await apiGet<ChatAgentResponse>(apiUrl.chatAgent(id ?? ""));
      return data.agent;
    },
    enabled: id !== null && id !== "",
    refetchInterval,
  });
};

export const useCreateChatAgent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: CreateChatAgentParams) =>
      apiPost<ChatAgentResponse>(API_ENDPOINTS.APP_CHAT_AGENTS, params),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};

export const useUpdateChatAgent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...params }: ChatAgentInput & { id: number | string }) =>
      apiPatch<ChatAgentResponse>(apiUrl.chatAgent(id), params),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};

export const useDeleteChatAgent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => apiDelete<ChatAgentDeleteResponse>(apiUrl.chatAgent(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};

export const useSetChatAgentEnabled = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ channels, enabled }: SetChatAgentEnabledParams) =>
      Promise.all(
        channels.map((channel) =>
          apiPatch<ChatChannelResponse>(apiUrl.chatChannel(channel.id), { enabled })
        )
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};
