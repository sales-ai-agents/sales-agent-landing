"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Bot, Plus } from "lucide-react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui";
import { FilterSelect, PageEmpty, PageError, PageLoading } from "@/components/dashboard";
import { useApiErrorToast } from "@/lib/hooks";
import { useChatAgents, useSetChatAgentEnabled } from "@dashboard/hooks";
import type { ChatAgent } from "@dashboard/types";
import { getToggleChannels, isAgentLimitReached, isChatAgentActive } from "../_lib/chat-agent";
import { DEFAULT_STATS_PERIOD_DAYS, useStatsPeriodOptions } from "../_lib/stats-period";
import { CreateAgentCard } from "./create-agent-card";
import { TextAgentCard } from "./text-agent-card";

const CREATE_HREF = "/dashboard/agents/create/text";

export const TextAgentsView = () => {
  const t = useTranslations("textAgents");
  const showApiError = useApiErrorToast();
  const statsPeriodOptions = useStatsPeriodOptions();
  const [days, setDays] = useState(DEFAULT_STATS_PERIOD_DAYS);
  const { data, isLoading, error, refetch } = useChatAgents(days);
  const setEnabled = useSetChatAgentEnabled();

  const handleToggle = (agent: ChatAgent): void => {
    const enabled = !isChatAgentActive(agent);
    setEnabled.mutate(
      { channels: getToggleChannels(agent), enabled },
      {
        onSuccess: () => toast.success(enabled ? t("activated") : t("list.paused")),
        onError: (mutationError) => showApiError(mutationError, "chat"),
      }
    );
  };

  if (isLoading) return <PageLoading message={t("list.loading")} />;
  if (error || !data) return <PageError error={error} onRetry={refetch} />;

  const { items: agents, total, max_agents: maxAgents } = data;
  const isLimitReached = isAgentLimitReached(total, maxAgents);

  if (agents.length === 0) {
    return (
      <PageEmpty
        icon={Bot}
        title={t("list.empty.title")}
        description={<p>{t("list.empty.description")}</p>}
        action={
          <Link className={buttonVariants()} href={CREATE_HREF}>
            <Plus aria-hidden="true" />
            {t("create")}
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect
          label={t("list.statsPeriod")}
          value={days}
          options={statsPeriodOptions}
          onChange={setDays}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {agents.map((agent) => (
          <TextAgentCard
            key={agent.id}
            agent={agent}
            isToggling={setEnabled.isPending}
            onToggle={handleToggle}
          />
        ))}
        {!isLimitReached && (
          <CreateAgentCard
            href={CREATE_HREF}
            title={t("create")}
            description={t("list.createCardDescription")}
          />
        )}
      </div>
      <p className="text-muted-foreground text-sm">
        {t("list.shown", { shown: agents.length, total })}
        {isLimitReached && ` · ${t("list.limitReached", { max: maxAgents })}`}
      </p>
    </div>
  );
};
