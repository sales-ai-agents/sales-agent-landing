"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertCircle, Info } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle, Skeleton, buttonVariants } from "@/components/ui";
import { useApiErrorToast } from "@/lib/hooks";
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

const PremiumNote = () => {
  const t = useTranslations("telegram.connect");

  return (
    <Alert variant="info">
      <Info aria-hidden="true" />
      <AlertDescription>{t("premiumNote")}</AlertDescription>
    </Alert>
  );
};

const PlanRequired = () => {
  const t = useTranslations("telegram.connect.planRequired");

  return (
    <Alert variant="warning">
      <AlertCircle aria-hidden="true" />
      <AlertTitle>{t("title")}</AlertTitle>
      <AlertDescription>
        <p>{t("description")}</p>
        <Link
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}
          href="/dashboard/billing"
        >
          {t("action")}
        </Link>
      </AlertDescription>
    </Alert>
  );
};

export const TelegramConnect = ({ agentId, canConnect, ensureAgentId }: TelegramConnectProps) => {
  const t = useTranslations("telegram.connect");
  const showApiError = useApiErrorToast();
  const { data: chat, isLoading, error } = useChat();
  const { data: agent } = useChatAgent(agentId);
  const deleteChannel = useDeleteChatChannel();
  const updateChannel = useUpdateChatChannel();
  const [method, setMethod] = useState<ConnectMethod | null>(null);

  const handleDisconnect = (channel: ChatChannel): void => {
    deleteChannel.mutate(channel.id, {
      onSuccess: ({ hint }) => toast.success(t(hint ? "disconnectedBusiness" : "disconnected")),
      onError: (mutationError) => showApiError(mutationError, "chat"),
    });
  };

  const handleEnable = (channel: ChatChannel): void => {
    updateChannel.mutate(
      { channelId: channel.id, enabled: true },
      {
        onSuccess: () => toast.success(t("agentActivated")),
        onError: (mutationError) => showApiError(mutationError, "chat"),
      }
    );
  };

  const isBusy = deleteChannel.isPending || updateChannel.isPending;

  if (isLoading) return <Skeleton className="h-40 w-full rounded-2xl" />;

  if (error || !chat) {
    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertDescription>{t("loadError")}</AlertDescription>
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
      {!canConnect && <p className="text-muted-foreground text-xs">{t("nameRequired")}</p>}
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
