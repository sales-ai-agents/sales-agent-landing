import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CHAT_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import { useUpdateChatAgent } from "@dashboard/hooks";
import { getAgentsHref } from "../../../_lib/agent-type";
import { toChatAgentInput, type ChatAgentContentFormData } from "../../../_lib/chat-agent-schema";

interface UseSubmitChatAgentResult {
  isPending: boolean;
  submit: (data: ChatAgentContentFormData) => Promise<void>;
}

export const useSubmitChatAgent = (
  ensureAgentId: (name: string) => Promise<number>
): UseSubmitChatAgentResult => {
  const router = useRouter();
  const { mutateAsync: updateAgent } = useUpdateChatAgent();
  const [isPending, setIsPending] = useState(false);

  const submit = async (data: ChatAgentContentFormData): Promise<void> => {
    setIsPending(true);
    try {
      const id = await ensureAgentId(data.name);
      await updateAgent({ id, ...toChatAgentInput(data) });
      toast.success("Агента створено");
      router.push(getAgentsHref("text"));
    } catch (error) {
      handleMutationError(error, CHAT_ERROR_MESSAGES);
    } finally {
      setIsPending(false);
    }
  };

  return { isPending, submit };
};
