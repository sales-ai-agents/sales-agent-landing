"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink, Loader2 } from "lucide-react";

import { Button, Input, Label, buttonVariants } from "@/components/ui";
import { useApiErrorToast } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useConnectChatBot } from "@dashboard/hooks";
import { getTelegramUrl } from "../../_lib/text-channel";
import { ConnectStepCard } from "./connect-step-card";

interface OwnBotConnectProps {
  canConnect: boolean;
  ensureAgentId: () => Promise<number>;
}

const BOT_FATHER_HANDLE = "BotFather";

export const OwnBotConnect = ({ canConnect, ensureAgentId }: OwnBotConnectProps) => {
  const t = useTranslations("telegram.ownBot");
  const tCommon = useTranslations("common");
  const showApiError = useApiErrorToast();
  const connectBot = useConnectChatBot();
  const [token, setToken] = useState("");
  const [isStarting, setIsStarting] = useState(false);
  const trimmedToken = token.trim();

  const handleConnect = async (): Promise<void> => {
    setIsStarting(true);
    try {
      const textAgentId = await ensureAgentId();
      await connectBot.mutateAsync({ token: trimmedToken, text_agent_id: textAgentId });
    } catch (error) {
      showApiError(error, "chat");
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <ol className="flex flex-col gap-3">
      <ConnectStepCard index={1} title={t("createStep.title")} state="active">
        <p>{t("createStep.description")}</p>
        <a
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "self-start")}
          href={getTelegramUrl(BOT_FATHER_HANDLE)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink aria-hidden="true" />
          {t("createStep.open", { handle: BOT_FATHER_HANDLE })}
        </a>
      </ConnectStepCard>
      <ConnectStepCard index={2} title={t("tokenStep.title")} state="active">
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="text-agent-bot-token" className="sr-only">
              {t("tokenStep.label")}
            </Label>
            <Input
              id="text-agent-bot-token"
              type="password"
              autoComplete="off"
              placeholder="123456789:AA…"
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
          </div>
          <Button
            type="button"
            disabled={!canConnect || !trimmedToken || isStarting}
            onClick={handleConnect}
          >
            {isStarting && <Loader2 className="animate-spin" aria-hidden="true" />}
            {tCommon("actions.connect")}
          </Button>
        </div>
      </ConnectStepCard>
    </ol>
  );
};
