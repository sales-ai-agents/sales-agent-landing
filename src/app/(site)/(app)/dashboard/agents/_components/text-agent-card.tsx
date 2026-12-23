"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { MessageCircle, Pause, Pencil, Play, Send } from "lucide-react";

import { Button, Card, buttonVariants } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import type { ChatAgent, ChatStats } from "@dashboard/types";
import { getToggleChannels, isChatAgentActive } from "../_lib/chat-agent";
import { getChannelUrl } from "../_lib/text-channel";
import { AgentIdentity } from "./agent-identity";
import { AgentMetric } from "./agent-metric";
import { TextAgentChannels } from "./text-agent-channels";
import { TextAgentDialogsChart } from "./text-agent-dialogs-chart";

interface TextAgentCardProps {
  agent: ChatAgent;
  isToggling: boolean;
  onToggle: (agent: ChatAgent) => void;
}

const TextAgentMetrics = ({ stats }: { stats: ChatStats | undefined }) => {
  const t = useTranslations("textAgents.card.metrics");
  const format = useFormatters();

  return (
    <div className="grid grid-cols-3 gap-3">
      <AgentMetric
        label={t("conversations")}
        value={format.number(stats?.conversations_total ?? 0)}
      />
      <AgentMetric label={t("efficiency")} value={`${Math.round(stats?.efficiency_pct ?? 0)}%`} />
      <AgentMetric label={t("timeSaved")} value={format.timeSaved(stats?.time_saved_min ?? 0)} />
    </div>
  );
};

export const TextAgentCard = ({ agent, isToggling, onToggle }: TextAgentCardProps) => {
  const t = useTranslations("textAgents.card");
  const tCommon = useTranslations("common");
  const isActive = isChatAgentActive(agent);
  const telegramUrl = agent.channels.map(getChannelUrl).find(Boolean);
  const canToggle = getToggleChannels(agent).length > 0;

  return (
    <Card className="flex flex-col gap-5 p-6">
      <AgentIdentity
        name={agent.name}
        id={agent.id}
        isActive={isActive}
        icon={MessageCircle}
        idPrefix="text"
      />
      <TextAgentMetrics stats={agent.stats} />
      {agent.stats?.series && <TextAgentDialogsChart series={agent.stats.series} />}
      <TextAgentChannels channels={agent.channels} />
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Link
          className={buttonVariants({ variant: "ghost", size: "sm" })}
          href={`/dashboard/agents/text/${agent.id}/edit`}
        >
          <Pencil aria-hidden="true" />
          {tCommon("actions.edit")}
        </Link>
        {telegramUrl && (
          <a
            className={buttonVariants({ variant: "secondary", size: "sm" })}
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Send aria-hidden="true" />
            {t("openInTelegram")}
          </a>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isToggling || !canToggle}
          onClick={() => onToggle(agent)}
        >
          {isActive ? (
            <>
              <Pause aria-hidden="true" />
              {t("pause")}
            </>
          ) : (
            <>
              <Play aria-hidden="true" />
              {t("activate")}
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};
