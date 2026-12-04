import { Send } from "lucide-react";

import { Badge, type BadgeProps } from "@/components/ui";
import type { ChatChannel, ChatChannelStatus } from "@dashboard/types";
import { CHANNEL_KIND_LABELS, getChannelHandle } from "../_lib/text-channel";

interface TextAgentChannelsProps {
  channels: ChatChannel[];
}

const CHANNEL_VARIANTS: Record<ChatChannelStatus, BadgeProps["variant"]> = {
  active: "secondary",
  pending: "warning",
  error: "destructive",
  disabled: "muted",
};

export const TextAgentChannels = ({ channels }: TextAgentChannelsProps) => (
  <div className="flex flex-col gap-2">
    <span className="caption text-muted-foreground">
      {channels.length > 1 ? "Канали" : "Канал"}
    </span>
    {channels.length > 0 ? (
      <ul className="flex flex-wrap gap-2">
        {channels.map((channel) => (
          <li key={channel.id} className="max-w-full">
            <Badge variant={CHANNEL_VARIANTS[channel.status]} className="max-w-full">
              <Send aria-hidden="true" />
              <span className="truncate">
                @{getChannelHandle(channel)} · {CHANNEL_KIND_LABELS[channel.kind]}
              </span>
            </Badge>
          </li>
        ))}
      </ul>
    ) : (
      <span className="text-muted-foreground text-sm">Telegram не підключено</span>
    )}
  </div>
);
