"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Info } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle, Skeleton, buttonVariants } from "@/components/ui";
import { CHAT_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import { cn } from "@/lib/utils";
import {
  useChat,
  useChatAgent,
  useDeleteChatChannel,
  useUpdateChatChannel,
} from "@dashboard/hooks";
import type { ChatChannel } from "@dashboard/types";
import { getConnectedChannels } from "../../_lib/chat-agent";
import { BusinessConnect } from "./business-connect";
import { ConnectMethodPicker, type ConnectMethod } from "./connect-method-picker";
import { ConnectedChannel } from "./connected-channel";
import { OwnBotConnect } from "./own-bot-connect";

interface TelegramConnectProps {
  agentId: number | null;
  canConnect: boolean;
  ensureAgentId: () => Promise<number>;
}

const PremiumNote = () => (
  <Alert variant="info">
    <Info aria-hidden="true" />
    <AlertDescription>
      Меню «Telegram для бізнесу → Чат-боти» у застосунку Telegram доступне з Telegram Premium. Без
      Premium оберіть «Свій бот».
    </AlertDescription>
  </Alert>
);

const PlanRequired = () => (
  <Alert variant="warning">
    <AlertCircle aria-hidden="true" />
    <AlertTitle>Telegram підключається на тарифі PRO+</AlertTitle>
    <AlertDescription>
      <p>Агента можна створити зараз, а Telegram підключити після оновлення тарифу.</p>
      <Link
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}
        href="/dashboard/billing"
      >
        Змінити тариф
      </Link>
    </AlertDescription>
  </Alert>
);

export const TelegramConnect = ({ agentId, canConnect, ensureAgentId }: TelegramConnectProps) => {
  const { data: chat, isLoading, error } = useChat();
  const { data: agent } = useChatAgent(agentId);
  const deleteChannel = useDeleteChatChannel();
  const updateChannel = useUpdateChatChannel();
  const [method, setMethod] = useState<ConnectMethod | null>(null);

  const handleDisconnect = (channel: ChatChannel): void => {
    deleteChannel.mutate(channel.id, {
      onSuccess: ({ hint }) => toast.success(hint ?? "Telegram відключено"),
      onError: (mutationError) => handleMutationError(mutationError, CHAT_ERROR_MESSAGES),
    });
  };

  const handleEnable = (channel: ChatChannel): void => {
    updateChannel.mutate(
      { channelId: channel.id, enabled: true },
      {
        onSuccess: () => toast.success("Агента активовано"),
        onError: (mutationError) => handleMutationError(mutationError, CHAT_ERROR_MESSAGES),
      }
    );
  };

  const isBusy = deleteChannel.isPending || updateChannel.isPending;

  if (isLoading) return <Skeleton className="h-40 w-full rounded-2xl" />;

  if (error || !chat) {
    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertDescription>Не вдалося завантажити стан Telegram. Оновіть сторінку.</AlertDescription>
      </Alert>
    );
  }

  const connectedChannels = getConnectedChannels(agent?.channels ?? []);
  if (connectedChannels.length > 0) {
    return (
      <ul className="flex flex-col gap-3">
        {connectedChannels.map((channel) => (
          <ConnectedChannel
            key={channel.id}
            channel={channel}
            isBusy={isBusy}
            onEnable={handleEnable}
            onDisconnect={handleDisconnect}
          />
        ))}
      </ul>
    );
  }

  if (!chat.allowed) return <PlanRequired />;

  const activeMethod = method ?? (chat.business_available ? "business" : "bot");

  return (
    <div className="space-y-4">
      <ConnectMethodPicker
        value={activeMethod}
        isBusinessAvailable={chat.business_available}
        onChange={setMethod}
      />
      {!canConnect && (
        <p className="text-muted-foreground text-xs">
          Вкажіть ім&apos;я агента, щоб підключити Telegram.
        </p>
      )}
      {activeMethod === "business" ? (
        <>
          <PremiumNote />
          <BusinessConnect
            agentId={agentId}
            botUsername={chat.bot_username}
            canConnect={canConnect}
            ensureAgentId={ensureAgentId}
          />
        </>
      ) : (
        <OwnBotConnect canConnect={canConnect} ensureAgentId={ensureAgentId} />
      )}
    </div>
  );
};
