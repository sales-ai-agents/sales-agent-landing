import { useQuery } from "@tanstack/react-query";

import { apiGet } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-config";
import type { ChatTemplatesResponse } from "@dashboard/types";
import { chatKeys } from "./use-chat";

const TEMPLATES_STALE_TIME_MS = 30 * 60 * 1000;

export const useChatTemplates = () => {
  return useQuery<ChatTemplatesResponse>({
    queryKey: chatKeys.templates,
    queryFn: () => apiGet<ChatTemplatesResponse>(API_ENDPOINTS.APP_CHAT_TEMPLATES),
    staleTime: TEMPLATES_STALE_TIME_MS,
  });
};
