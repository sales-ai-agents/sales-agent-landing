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
import { CHANNEL_KIND_LABELS, getChannelHandle } from "../../_lib/text-channel";

interface ConnectedChannelProps {
  channel: ChatChannel;
  isDisconnecting: boolean;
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
  isDisconnecting,
  onDisconnect,
}: ConnectedChannelProps) => {
  const {
    title,
    icon: StatusIcon,
    containerClassName,
    iconClassName,
  } = STATUS_VIEWS[channel.status];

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
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isDisconnecting}
        onClick={() => onDisconnect(channel)}
      >
        {isDisconnecting && <Loader2 className="animate-spin" aria-hidden="true" />}
        Відключити
      </Button>
    </li>
  );
};
