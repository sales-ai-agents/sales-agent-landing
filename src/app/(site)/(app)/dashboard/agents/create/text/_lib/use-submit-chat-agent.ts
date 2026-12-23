import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useApiErrorToast } from "@/lib/hooks";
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
  const t = useTranslations("textAgents.wizard");
  const showApiError = useApiErrorToast();
  const router = useRouter();
  const { mutateAsync: updateAgent } = useUpdateChatAgent();
  const [isPending, setIsPending] = useState(false);

  const submit = async (data: ChatAgentContentFormData): Promise<void> => {
    setIsPending(true);
    try {
      const id = await ensureAgentId(data.name);
      await updateAgent({ id, ...toChatAgentInput(data) });
      toast.success(t("created"));
      router.push(getAgentsHref("text"));
    } catch (error) {
      showApiError(error, "chat");
    } finally {
      setIsPending(false);
    }
  };

  return { isPending, submit };
};
