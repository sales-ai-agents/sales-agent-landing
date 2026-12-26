import { useQuery, useMutation, useQueryClient, type Query } from "@tanstack/react-query";

import { trackEvent, type AgentEventSource } from "@/lib/analytics";
import { apiGet, apiPost, apiPatch, apiDelete } from "@/lib/api-client";
import { API_ENDPOINTS, apiUrl } from "@/lib/api-config";
import type {
  Agent,
  AgentDetail,
  AgentDetailResponse,
  AgentsResponse,
  CreateAgentParams,
  CreateAgentResponse,
  UpdateAgentParams,
  UpdateAgentResponse,
  TestCallParams,
} from "@dashboard/types";

interface UseAgentsOptions {
  stats?: boolean;
  days?: number;
}

const AGENT_LISTS_FILTER = {
  queryKey: ["agents"],
  predicate: (query: Query) =>
    typeof query.queryKey[1] === "object" &&
    query.queryKey[1] !== null &&
    "stats" in query.queryKey[1],
} as const;

export const useAgents = (options?: UseAgentsOptions) => {
  const withStats = options?.stats ?? false;
  const days = options?.days;

  return useQuery<Agent[]>({
    queryKey: ["agents", { stats: withStats, days }],
    queryFn: async () => {
      const url = withStats ? apiUrl.agents({ stats: true, days }) : API_ENDPOINTS.APP_AGENTS;
      const data = await apiGet<AgentsResponse>(url);
      return data.agents;
    },
  });
};

/** `undefined` until the list has loaded. */
export const useHasAgents = (): boolean | undefined => {
  const { data } = useAgents();
  return data && data.length > 0;
};

export const useAgent = (id: string) => {
  return useQuery<AgentDetail | null>({
    queryKey: ["agents", "detail", id],
    queryFn: async () => {
      const data = await apiGet<AgentDetailResponse>(apiUrl.agent(id));
      return data.agent;
    },
    enabled: !!id,
  });
};

export const useCreateAgent = (source: AgentEventSource) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAgentParams): Promise<CreateAgentResponse> => {
      return apiPost<CreateAgentResponse>(API_ENDPOINTS.APP_AGENTS, data);
    },
    // Awaited: the server may bind a number to the first agent, so both lists must be fresh.
    onSuccess: async () => {
      trackEvent("agent_created", { source });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["agents"] }),
        queryClient.invalidateQueries({ queryKey: ["numbers"] }),
      ]);
    },
  });
};

export const useToggleAgentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: number; is_active: boolean }) => {
      return apiPatch<UpdateAgentResponse>(apiUrl.agent(id), { is_active });
    },
    onMutate: async ({ id, is_active }) => {
      await queryClient.cancelQueries(AGENT_LISTS_FILTER);
      const previousLists = queryClient.getQueriesData<Agent[]>(AGENT_LISTS_FILTER);

      queryClient.setQueriesData<Agent[]>(AGENT_LISTS_FILTER, (old) =>
        old?.map((agent) => (agent.id === id ? { ...agent, is_active } : agent))
      );

      return { previousLists };
    },
    onError: (_err, _vars, context) => {
      context?.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
};

export const useDeleteAgent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number | string) => {
      return apiDelete(apiUrl.agent(id));
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries(AGENT_LISTS_FILTER);
      const previousLists = queryClient.getQueriesData<Agent[]>(AGENT_LISTS_FILTER);

      queryClient.setQueriesData<Agent[]>(AGENT_LISTS_FILTER, (old) =>
        old?.filter((agent) => String(agent.id) !== String(id))
      );

      return { previousLists };
    },
    onError: (_err, _vars, context) => {
      context?.previousLists.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
};

export const useUpdateAgent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateAgentParams & { id: number | string }) => {
      return apiPatch<UpdateAgentResponse>(apiUrl.agent(id), data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      queryClient.invalidateQueries({ queryKey: ["numbers"] });
    },
  });
};

export const useTestCall = (source: AgentEventSource) => {
  return useMutation({
    mutationFn: async (params: TestCallParams) => {
      return apiPost(API_ENDPOINTS.APP_TEST_CALL, params);
    },
    onSuccess: () => trackEvent("agent_test_call", { source }),
  });
};
