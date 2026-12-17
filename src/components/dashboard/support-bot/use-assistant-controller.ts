import { useState } from "react";

import { ASSISTANT_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import {
  useConfirmAssistantAction,
  useIsAssistantBusy,
  useSendAssistantMessage,
} from "@dashboard/hooks";
import type { AssistantConversation } from "@dashboard/types";

const notifyError = (error: unknown): void => handleMutationError(error, ASSISTANT_ERROR_MESSAGES);

export const useAssistantController = ({ threadId, pending }: AssistantConversation) => {
  const isBusy = useIsAssistantBusy();
  const sendMessage = useSendAssistantMessage();
  const confirmAction = useConfirmAssistantAction();
  const [input, setInput] = useState("");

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
