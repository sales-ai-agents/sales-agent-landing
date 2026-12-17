import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { ApiError, apiDelete, apiGet, apiPost } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-config";
import {
  ASSISTANT_AFFECTED_QUERY_KEYS,
  EMPTY_ASSISTANT_CONVERSATION,
  appendUserMessage,
  applyAssistantTurn,
  hasSuccessfulChange,
  toAssistantConversation,
} from "../assistant";
import type {
  AssistantConversation,
  AssistantConversationResponse,
  AssistantTurnResponse,
  ConfirmAssistantActionParams,
  ResetAssistantResponse,
  SendAssistantMessageParams,
} from "@dashboard/types";

const CONVERSATION_KEY = ["assistant", "conversation"] as const;
const TURN_MUTATION_KEY = ["assistant", "turn"] as const;
const STALE_CONVERSATION_CODES: ReadonlySet<string> = new Set([
  "thread_not_found",
  "nothing_to_confirm",
]);

interface SendMessageContext {
  previous?: AssistantConversation;
}

const syncAfterTurn = (queryClient: QueryClient, turn: AssistantTurnResponse): void => {
  queryClient.setQueryData<AssistantConversation>(CONVERSATION_KEY, (current) =>
    applyAssistantTurn(current ?? EMPTY_ASSISTANT_CONVERSATION, turn)
  );
  if (!hasSuccessfulChange(turn.actions)) return;
  ASSISTANT_AFFECTED_QUERY_KEYS.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
};

const refetchIfStale = (queryClient: QueryClient, error: unknown): void => {
  if (!(error instanceof ApiError) || !STALE_CONVERSATION_CODES.has(error.code)) return;
  queryClient.invalidateQueries({ queryKey: CONVERSATION_KEY });
};

export const useAssistantConversation = () => {
  return useQuery<AssistantConversation, ApiError>({
    queryKey: CONVERSATION_KEY,
    queryFn: async () => {
      const response = await apiGet<AssistantConversationResponse>(API_ENDPOINTS.APP_ASSISTANT);
      return toAssistantConversation(response);
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
};

export const useIsAssistantBusy = (): boolean => {
  return useIsMutating({ mutationKey: TURN_MUTATION_KEY }) > 0;
};

export const useSendAssistantMessage = () => {
  const queryClient = useQueryClient();

  return useMutation<
    AssistantTurnResponse,
    ApiError,
    SendAssistantMessageParams,
    SendMessageContext
  >({
    mutationKey: TURN_MUTATION_KEY,
    mutationFn: (params) => apiPost<AssistantTurnResponse>(API_ENDPOINTS.APP_ASSISTANT, params),
    onMutate: async ({ message }) => {
      await queryClient.cancelQueries({ queryKey: CONVERSATION_KEY });
      const previous = queryClient.getQueryData<AssistantConversation>(CONVERSATION_KEY);
      queryClient.setQueryData<AssistantConversation>(CONVERSATION_KEY, (current) =>
        appendUserMessage(current ?? EMPTY_ASSISTANT_CONVERSATION, message)
      );
      return { previous };
    },
    onSuccess: (turn) => syncAfterTurn(queryClient, turn),
    onError: (error, _params, context) => {
      queryClient.setQueryData(CONVERSATION_KEY, context?.previous);
      refetchIfStale(queryClient, error);
    },
  });
};

export const useConfirmAssistantAction = () => {
  const queryClient = useQueryClient();

  return useMutation<AssistantTurnResponse, ApiError, ConfirmAssistantActionParams>({
    mutationKey: TURN_MUTATION_KEY,
    mutationFn: (params) =>
      apiPost<AssistantTurnResponse>(API_ENDPOINTS.APP_ASSISTANT_CONFIRM, params),
    onSuccess: (turn) => syncAfterTurn(queryClient, turn),
    onError: (error) => refetchIfStale(queryClient, error),
  });
};

export const useResetAssistant = () => {
  const queryClient = useQueryClient();

  return useMutation<ResetAssistantResponse, ApiError>({
    mutationFn: () => apiDelete<ResetAssistantResponse>(API_ENDPOINTS.APP_ASSISTANT),
    onSuccess: () => {
      queryClient.setQueryData<AssistantConversation>(CONVERSATION_KEY, (current) => ({
        ...EMPTY_ASSISTANT_CONVERSATION,
        dailyLimit: current?.dailyLimit ?? null,
      }));
    },
  });
};
