import { useMutation, useQuery } from "@tanstack/react-query";

import { trackEvent } from "@/lib/analytics";
import { apiGet, apiPost } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-config";
import type {
  AgentTemplatesResponse,
  FillFromSiteParams,
  FillFromSiteResponse,
} from "@dashboard/types";

export const useAgentTemplates = () => {
  return useQuery<AgentTemplatesResponse>({
    queryKey: ["agent-templates"],
    queryFn: () => apiGet<AgentTemplatesResponse>(API_ENDPOINTS.APP_AGENT_TEMPLATES),
    staleTime: 30 * 60 * 1000,
  });
};

export const FILL_FROM_SITE_KEY = ["agent-templates", "from-site"] as const;

export const useFillFromSite = () => {
  return useMutation<FillFromSiteResponse, Error, FillFromSiteParams>({
    mutationKey: FILL_FROM_SITE_KEY,
    mutationFn: (params) =>
      apiPost<FillFromSiteResponse>(API_ENDPOINTS.APP_AGENT_TEMPLATES_FROM_SITE, params),
    onSuccess: () => trackEvent("agent_site_fill", { result: "ok" }),
    onError: () => trackEvent("agent_site_fill", { result: "error" }),
  });
};
