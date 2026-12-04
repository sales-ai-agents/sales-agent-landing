"use client";

import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui";
import { CHAT_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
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
const BUSINESS_SETTINGS_PATH = ["Налаштування", "Telegram Business", "Чат-боти"] as const;

const SettingsPath = () => (
  <div
    className="flex flex-wrap items-center gap-1.5"
    aria-label={BUSINESS_SETTINGS_PATH.join(" → ")}
  >
    {BUSINESS_SETTINGS_PATH.map((item, index) => (
      <span key={item} className="flex items-center gap-1.5">
        {index > 0 && <span aria-hidden="true">→</span>}
        <span className="bg-muted text-foreground rounded-md px-2 py-1">{item}</span>
      </span>
    ))}
  </div>
);

export const BusinessConnect = ({
  agentId,
  botUsername,
  canConnect,
  ensureAgentId,
}: BusinessConnectProps) => {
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
      handleMutationError(error, CHAT_ERROR_MESSAGES);
    } finally {
      setIsStarting(false);
    }
  };

  const botLabel = botUsername ? `@${botUsername}` : "бота Calls4U";

  return (
    <ol className="flex flex-col gap-3">
      <ConnectStepCard index={1} title="Відкрийте бота Calls4U" state={link ? "done" : "active"}>
        <p>Натисніть «Start» у {botLabel}. Так ми розуміємо, що акаунт ваш.</p>
        {link ? (
          <div className="flex flex-wrap items-center gap-3">
            <a
              className={buttonVariants({ variant: "outline", size: "sm" })}
              href={link.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink aria-hidden="true" />
              Відкрити знову
            </a>
            <span>Посилання діє {link.expires_in_min} хв</span>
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
              Відкрити в Telegram
            </Button>
            <p>Якщо цей Telegram уже підключений до іншого агента, він перейде до цього.</p>
          </>
        )}
      </ConnectStepCard>
      <ConnectStepCard
        index={2}
        title="Підключіть бота до свого акаунта"
        state={link ? "active" : "idle"}
      >
        {link && link.steps.length > 0 ? (
          <ol className="list-inside list-decimal space-y-1">
            {link.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        ) : (
          <>
            <p>У Telegram відкрийте:</p>
            <SettingsPath />
          </>
        )}
        <p>Для цього потрібен Telegram Premium.</p>
      </ConnectStepCard>
      <ConnectStepCard index={3} title="Чекаємо підключення" state={link ? "active" : "idle"}>
        <p aria-live="polite" className="flex items-center gap-2">
          {link && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
          Щойно додасте бота в «Чат-боти», ми побачимо це автоматично.
        </p>
      </ConnectStepCard>
    </ol>
  );
};
