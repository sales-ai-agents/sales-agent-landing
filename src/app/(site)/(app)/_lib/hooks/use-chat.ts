import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { API_ENDPOINTS, apiUrl } from "@/lib/api-config";
import type {
  ChatBusinessLink,
  ChatBusinessLinkParams,
  ChatChannelDeleteResponse,
  ChatChannelResponse,
  ChatOverview,
  ConnectChatBotParams,
  UpdateChatChannelParams,
} from "@dashboard/types";

export const chatKeys = {
  all: ["chat"] as const,
  agents: (days?: number) => ["chat", "agents", { days }] as const,
  agent: (id: number | string) => ["chat", "agent", String(id)] as const,
  templates: ["chat", "templates"] as const,
};

export const useChat = () => {
  return useQuery<ChatOverview>({
    queryKey: chatKeys.all,
    queryFn: () => apiGet<ChatOverview>(API_ENDPOINTS.APP_CHAT),
  });
};

export const useCreateBusinessLink = () => {
  return useMutation({
    mutationFn: (params: ChatBusinessLinkParams) =>
      apiPost<ChatBusinessLink>(API_ENDPOINTS.APP_CHAT_BUSINESS_LINK, params),
  });
};

export const useConnectChatBot = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: ConnectChatBotParams) =>
      apiPost<ChatChannelResponse>(API_ENDPOINTS.APP_CHAT_BOT, params),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};

export const useUpdateChatChannel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ channelId, ...params }: UpdateChatChannelParams & { channelId: number }) =>
      apiPatch<ChatChannelResponse>(apiUrl.chatChannel(channelId), params),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};

export const useDeleteChatChannel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (channelId: number) =>
      apiDelete<ChatChannelDeleteResponse>(apiUrl.chatChannel(channelId)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.all }),
  });
};
