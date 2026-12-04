import { useCallback, useRef, useState } from "react";

import { useCreateChatAgent } from "@dashboard/hooks";

interface UseChatAgentDraftResult {
  agentId: number | null;
  ensureAgentId: (name: string) => Promise<number>;
}

export const useChatAgentDraft = (): UseChatAgentDraftResult => {
  const { mutateAsync: createAgent } = useCreateChatAgent();
  const [agentId, setAgentId] = useState<number | null>(null);
  const agentIdRef = useRef<number | null>(null);
  const creationRef = useRef<Promise<number> | null>(null);

  const ensureAgentId = useCallback(
    (name: string): Promise<number> => {
      if (agentIdRef.current !== null) return Promise.resolve(agentIdRef.current);
      creationRef.current ??= createAgent({ name: name.trim() })
        .then(({ agent }) => {
          agentIdRef.current = agent.id;
          setAgentId(agent.id);
          return agent.id;
        })
        .finally(() => {
          creationRef.current = null;
        });
      return creationRef.current;
    },
    [createAgent]
  );

  return { agentId, ensureAgentId };
};
