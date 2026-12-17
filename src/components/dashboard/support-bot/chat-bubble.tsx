import type { ReactNode } from "react";

import { Bubble, BubbleContent, Message, MessageAvatar, MessageContent } from "@/components/ui";
import { formatChatMarkdown } from "@/lib/chat-markdown";
import { cn } from "@/lib/utils";
import { BotAvatar } from "./bot-avatar";

export type ChatRole = "user" | "assistant";

interface ChatBubbleProps {
  role: ChatRole;
  content: string;
  children?: ReactNode;
}

const RICH_TEXT_CLASS_NAME = cn(
  "prose prose-sm dark:prose-invert max-w-none",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2"
);

export const ChatBubble = ({ role, content, children }: ChatBubbleProps) => {
  const isUser = role === "user";

  if (!content && !children) return null;

  return (
    <Message align={isUser ? "end" : "start"}>
      {!isUser && (
        <MessageAvatar>
          <BotAvatar />
        </MessageAvatar>
      )}
      <MessageContent>
        {content && (
          <Bubble variant={isUser ? "default" : "secondary"} align={isUser ? "end" : "start"}>
            <BubbleContent>
              {isUser ? (
                <p className="text-sm whitespace-pre-wrap">{content}</p>
              ) : (
                <div
                  className={RICH_TEXT_CLASS_NAME}
                  dangerouslySetInnerHTML={{ __html: formatChatMarkdown(content) }}
                />
              )}
            </BubbleContent>
          </Bubble>
        )}
        {children}
      </MessageContent>
    </Message>
  );
};
