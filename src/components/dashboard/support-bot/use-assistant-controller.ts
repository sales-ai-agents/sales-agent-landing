import { useState } from "react";

import { useApiErrorToast } from "@/lib/hooks";
import {
  useConfirmAssistantAction,
  useIsAssistantBusy,
  useSendAssistantMessage,
} from "@dashboard/hooks";
import type { AssistantConversation } from "@dashboard/types";

export const useAssistantController = ({ threadId, pending }: AssistantConversation) => {
  const isBusy = useIsAssistantBusy();
  const sendMessage = useSendAssistantMessage();
  const confirmAction = useConfirmAssistantAction();
  const showApiError = useApiErrorToast();
  const [input, setInput] = useState("");

  const notifyError = (error: unknown): void => showApiError(error, "assistant");

  const send = (text: string): void => {
    const message = text.trim();
    if (!message || isBusy) return;

    setInput("");
    sendMessage.mutate(
      { message, thread_id: threadId ?? undefined },
      {
        onError: (error) => {
          setInput(message);
          notifyError(error);
        },
      }
    );
  };

  const decide = (approve: boolean): void => {
    if (!pending || threadId === null) return;

    confirmAction.mutate(
      { thread_id: threadId, pending_id: pending.id, approve },
      { onError: notifyError }
    );
  };

  return { input, setInput, isBusy, send, decide };
};
