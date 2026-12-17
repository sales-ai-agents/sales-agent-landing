import { Bubble, BubbleContent, Message, MessageAvatar, MessageContent } from "@/components/ui";
import { BotAvatar } from "./bot-avatar";

interface ChatWelcomeProps {
  text: string;
}

export const ChatWelcome = ({ text }: ChatWelcomeProps) => (
  <Message align="start">
    <MessageAvatar>
      <BotAvatar />
    </MessageAvatar>
    <MessageContent>
      <Bubble variant="secondary">
        <BubbleContent>
          <p className="text-sm">{text}</p>
        </BubbleContent>
      </Bubble>
    </MessageContent>
  </Message>
);
