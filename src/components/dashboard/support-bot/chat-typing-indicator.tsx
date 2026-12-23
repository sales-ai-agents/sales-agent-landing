import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Bubble, BubbleContent, Message, MessageAvatar, MessageContent } from "@/components/ui";
import { BotAvatar } from "./bot-avatar";

interface ChatTypingIndicatorProps {
  label?: string;
}

export const ChatTypingIndicator = ({ label }: ChatTypingIndicatorProps) => {
  const t = useTranslations("assistant.chat");

  return (
    <Message align="start" role="status" aria-live="polite">
      <MessageAvatar>
        <BotAvatar />
      </MessageAvatar>
      <MessageContent>
        <Bubble variant="secondary">
          <BubbleContent className="flex items-center gap-2">
            <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" aria-hidden="true" />
            {label ? (
              <span className="text-muted-foreground text-xs">{label}</span>
            ) : (
              <span className="sr-only">{t("typing")}</span>
            )}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
};
