import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PauseCircle,
  Send,
  type LucideIcon,
} from "lucide-react";

import { Badge, Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { ChatChannel, ChatChannelStatus } from "@dashboard/types";
import {
  CHANNEL_KIND_LABELS,
  getChannelErrorLabel,
  getChannelHandle,
} from "../../_lib/text-channel";

interface ConnectedChannelProps {
  channel: ChatChannel;
  isBusy: boolean;
  onEnable: (channel: ChatChannel) => void;
  onDisconnect: (channel: ChatChannel) => void;
}

interface StatusView {
  title: string;
  icon: LucideIcon;
  containerClassName: string;
  iconClassName: string;
}

const STATUS_VIEWS: Record<ChatChannelStatus, StatusView> = {
  active: {
    title: "Telegram підключено",
    icon: CheckCircle2,
    containerClassName: "border-success/20 bg-success/10",
    iconClassName: "text-success",
  },
  pending: {
    title: "Очікуємо підключення Telegram",
    icon: Loader2,
    containerClassName: "border-warning/20 bg-warning/10",
    iconClassName: "text-warning",
  },
  disabled: {
    title: "Telegram на паузі",
    icon: PauseCircle,
    containerClassName: "border-border bg-muted/50",
    iconClassName: "text-muted-foreground",
  },
  error: {
    title: "Помилка підключення Telegram",
    icon: AlertCircle,
    containerClassName: "border-destructive/20 bg-destructive/10",
    iconClassName: "text-destructive",
  },
};

export const ConnectedChannel = ({
  channel,
  isBusy,
  onEnable,
  onDisconnect,
}: ConnectedChannelProps) => {
  const {
    title,
    icon: StatusIcon,
    containerClassName,
    iconClassName,
  } = STATUS_VIEWS[channel.status];
  const reason = channel.status === "active" ? null : getChannelErrorLabel(channel);

  return (
    <li
      className={cn("flex flex-wrap items-center gap-3 rounded-2xl border p-4", containerClassName)}
    >
      <StatusIcon className={cn("size-5 shrink-0", iconClassName)} aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <b className="text-sm">{title}</b>
        <Badge variant="secondary" className="max-w-full">
          <Send aria-hidden="true" />
          <span className="truncate">
            @{getChannelHandle(channel)} · {CHANNEL_KIND_LABELS[channel.kind]}
          </span>
        </Badge>
        {reason && <p className="text-muted-foreground text-xs">{reason}</p>}
      </div>
      <div className="flex items-center gap-2">
        {channel.status === "disabled" && (
          <Button type="button" size="sm" disabled={isBusy} onClick={() => onEnable(channel)}>
            Увімкнути
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy}
          onClick={() => onDisconnect(channel)}
        >
          Відключити
        </Button>
      </div>
    </li>
  );
};
