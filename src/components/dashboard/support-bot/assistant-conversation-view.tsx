"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { SUPPORT_BOT_SUGGESTION_KEYS } from "@/lib/support-bot-config";
import { ASSISTANT_MESSAGE_MAX_LENGTH, getComposerHint } from "@dashboard/assistant";
import type { AssistantConversation } from "@dashboard/types";
import { ChatBubble } from "./chat-bubble";
import { ChatComposer } from "./chat-composer";
import { ChatSuggestions } from "./chat-suggestions";
import { ChatTypingIndicator } from "./chat-typing-indicator";
import { ChatWelcome } from "./chat-welcome";
import { useInternalLinkClick } from "./use-internal-link-click";
import { useScrollToBottom } from "./use-scroll-to-bottom";
import { AssistantActionList } from "./assistant-action-list";
import { AssistantPendingCard } from "./assistant-pending-card";
import { AssistantResetButton } from "./assistant-reset-button";
import { useAssistantController } from "./use-assistant-controller";

interface AssistantConversationViewProps {
  conversation: AssistantConversation;
  onClose: () => void;
}

export const AssistantConversationView = ({
  conversation,
  onClose,
}: AssistantConversationViewProps) => {
  const t = useTranslations("assistant");
  const tComposer = useTranslations("assistant.composer");
  const { messages, pending } = conversation;
  const { input, setInput, isBusy, send, decide } = useAssistantController(conversation);
  const scrollRef = useScrollToBottom(`${messages.length}:${pending?.id}:${isBusy}`);
  const handleLinkClick = useInternalLinkClick(onClose);
  const suggestions = useMemo(
    () => SUPPORT_BOT_SUGGESTION_KEYS.map((key) => t(`suggestions.${key}`)),
    [t]
  );

  return (
    <>
      {messages.length > 0 && (
        <div className="flex justify-end border-b px-3 py-1">
          <AssistantResetButton isDisabled={isBusy} />
        </div>
      )}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4" onClick={handleLinkClick}>
        <ChatWelcome text={t("welcome")} />
        {messages.length === 0 && (
          <ChatSuggestions suggestions={suggestions} onSelect={send} isDisabled={isBusy} />
        )}
        <div className="mt-4 flex flex-col gap-4">
          {messages.map((message) => (
            <ChatBubble key={message.id} role={message.role} content={message.text}>
              <AssistantActionList actions={message.actions} onNavigate={onClose} />
            </ChatBubble>
          ))}
          {pending && (
            <AssistantPendingCard pending={pending} isDisabled={isBusy} onDecision={decide} />
          )}
          {isBusy && <ChatTypingIndicator label={t("chat.busy")} />}
        </div>
      </div>
      <ChatComposer
        value={input}
        onChange={setInput}
        onSubmit={send}
        isDisabled={isBusy}
        maxLength={ASSISTANT_MESSAGE_MAX_LENGTH}
        hint={getComposerHint(conversation, tComposer)}
      />
    </>
  );
};
