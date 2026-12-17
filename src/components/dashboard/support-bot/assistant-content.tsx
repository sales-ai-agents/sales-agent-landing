"use client";

import { useAssistantConversation } from "@dashboard/hooks";
import { AssistantConversationView } from "./assistant-conversation-view";
import { AssistantLoadError } from "./assistant-load-error";
import { AssistantLoading } from "./assistant-loading";

interface AssistantContentProps {
  onClose: () => void;
}

export const AssistantContent = ({ onClose }: AssistantContentProps) => {
  const { data: conversation, isLoading, refetch } = useAssistantConversation();

  if (isLoading) return <AssistantLoading />;
  if (!conversation) return <AssistantLoadError onRetry={() => void refetch()} />;

  return <AssistantConversationView conversation={conversation} onClose={onClose} />;
};
