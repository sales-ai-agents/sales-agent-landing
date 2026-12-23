"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink, Loader2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui";
import { useApiErrorToast } from "@/lib/hooks";
import { useChatAgent, useCreateBusinessLink } from "@dashboard/hooks";
import type { ChatBusinessLink } from "@dashboard/types";
import { ConnectStepCard } from "./connect-step-card";

interface BusinessConnectProps {
  agentId: number | null;
  botUsername?: string;
  canConnect: boolean;
  ensureAgentId: () => Promise<number>;
}

const AGENT_POLL_INTERVAL_MS = 3000;
const BUSINESS_SETTINGS_PATH = ["settings", "business", "chatbots"] as const;

const SettingsPath = () => {
  const t = useTranslations("telegram.business.settingsPath");
  const items = BUSINESS_SETTINGS_PATH.map((item) => t(item));

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label={items.join(" → ")}>
      {items.map((item, index) => (
        <span key={item} className="flex items-center gap-1.5">
          {index > 0 && <span aria-hidden="true">→</span>}
          <span className="bg-muted text-foreground rounded-md px-2 py-1">{item}</span>
        </span>
      ))}
    </div>
  );
};

export const BusinessConnect = ({
  agentId,
  botUsername,
  canConnect,
  ensureAgentId,
}: BusinessConnectProps) => {
  const t = useTranslations("telegram.business");
  const showApiError = useApiErrorToast();
  const createLink = useCreateBusinessLink();
  const [link, setLink] = useState<ChatBusinessLink | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  useChatAgent(agentId, link ? AGENT_POLL_INTERVAL_MS : false);

  const handleCreateLink = async (): Promise<void> => {
    setIsStarting(true);
    try {
      const textAgentId = await ensureAgentId();
      const data = await createLink.mutateAsync({ text_agent_id: textAgentId });
      setLink(data);
      window.open(data.link, "_blank", "noopener,noreferrer");
    } catch (error) {
      showApiError(error, "chat");
    } finally {
      setIsStarting(false);
    }
  };

  const botLabel = botUsername ? `@${botUsername}` : t("openStep.defaultBot");

  return (
    <ol className="flex flex-col gap-3">
      <ConnectStepCard index={1} title={t("openStep.title")} state={link ? "done" : "active"}>
        <p>{t("openStep.description", { bot: botLabel })}</p>
        {link ? (
          <div className="flex flex-wrap items-center gap-3">
            <a
              className={buttonVariants({ variant: "outline", size: "sm" })}
              href={link.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink aria-hidden="true" />
              {t("openStep.reopen")}
            </a>
            <span>{t("openStep.linkExpires", { minutes: link.expires_in_min })}</span>
          </div>
        ) : (
          <>
            <Button
              type="button"
              size="sm"
              className="self-start"
              disabled={!canConnect || isStarting}
              onClick={handleCreateLink}
            >
              {isStarting && <Loader2 className="animate-spin" aria-hidden="true" />}
              {t("openStep.open")}
            </Button>
            <p>{t("openStep.reassignNote")}</p>
          </>
        )}
      </ConnectStepCard>
      <ConnectStepCard index={2} title={t("linkStep.title")} state={link ? "active" : "idle"}>
        <p>{t("linkStep.openIn")}</p>
        <SettingsPath />
        <p>{t("linkStep.premiumRequired")}</p>
      </ConnectStepCard>
      <ConnectStepCard index={3} title={t("waitStep.title")} state={link ? "active" : "idle"}>
        <p aria-live="polite" className="flex items-center gap-2">
          {link && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
          {t("waitStep.description")}
        </p>
      </ConnectStepCard>
    </ol>
  );
};
