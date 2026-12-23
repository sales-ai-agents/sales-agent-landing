import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";

import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  Message,
  MessageAvatar,
  MessageContent,
} from "@/components/ui";

interface ChatPreviewProps {
  title: string;
  firstMessage: string;
}

export const ChatPreview = ({ title, firstMessage }: ChatPreviewProps) => {
  const t = useTranslations("textAgents.wizard.preview");

  return (
    <figure
      aria-label={t("label")}
      className="border-border bg-card flex flex-col overflow-hidden rounded-3xl border shadow-lg"
    >
      <figcaption className="border-border flex items-center gap-3 border-b px-4 py-3">
        <span
          aria-hidden="true"
          className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-full text-sm font-medium uppercase"
        >
          {title.charAt(0)}
        </span>
        <b className="text-sm">{title}</b>
      </figcaption>
      <BubbleGroup className="bg-muted/50 min-h-56 gap-3 p-4">
        <Message align="end">
          <MessageContent>
            <Bubble variant="tinted" align="end">
              <BubbleContent>{t("customerMessage")}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Message>
          <MessageAvatar className="size-6" />
          <MessageContent>
            <Bubble variant="outline">
              <BubbleContent>{firstMessage}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      </BubbleGroup>
      <div aria-hidden="true" className="border-border flex items-center gap-2 border-t p-3">
        <span className="text-muted-foreground flex-1 text-sm">{t("inputPlaceholder")}</span>
        <span className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-full">
          <ArrowRight className="size-4" />
        </span>
      </div>
    </figure>
  );
};
