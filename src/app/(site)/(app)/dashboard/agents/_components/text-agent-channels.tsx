import { useTranslations } from "next-intl";
import { Send } from "lucide-react";

import { Badge, type BadgeProps } from "@/components/ui";
import type { ChatChannel, ChatChannelStatus } from "@dashboard/types";
import { getChannelHandle } from "../_lib/text-channel";

interface TextAgentChannelsProps {
  channels: ChatChannel[];
}

const CHANNEL_VARIANTS: Record<ChatChannelStatus, BadgeProps["variant"]> = {
  active: "secondary",
  pending: "warning",
  error: "destructive",
  disabled: "muted",
};

export const TextAgentChannels = ({ channels }: TextAgentChannelsProps) => {
  const t = useTranslations("textAgents.channels");
  const tTelegram = useTranslations("telegram.channelKind");

  return (
    <div className="flex flex-col gap-2">
      <span className="caption text-muted-foreground">
        {channels.length > 1 ? t("multiple") : t("single")}
      </span>
      {channels.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {channels.map((channel) => (
            <li key={channel.id} className="max-w-full">
              <Badge variant={CHANNEL_VARIANTS[channel.status]} className="max-w-full">
                <Send aria-hidden="true" />
                <span className="truncate">
                  @{getChannelHandle(channel)} · {tTelegram(channel.kind)}
                </span>
              </Badge>
            </li>
          ))}
        </ul>
      ) : (
        <span className="text-muted-foreground text-sm">{t("empty")}</span>
      )}
    </div>
  );
};
