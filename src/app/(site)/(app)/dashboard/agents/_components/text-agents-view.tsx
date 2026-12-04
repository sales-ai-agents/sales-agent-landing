"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, Plus } from "lucide-react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui";
import { FilterSelect, PageEmpty, PageError, PageLoading } from "@/components/dashboard";
import { CHAT_ERROR_MESSAGES } from "@/lib/error-messages";
import { handleMutationError } from "@/lib/mutation-error";
import { useChatAgents, useSetChatAgentEnabled } from "@dashboard/hooks";
import type { ChatAgent } from "@dashboard/types";
import { getToggleChannels, isAgentLimitReached, isChatAgentActive } from "../_lib/chat-agent";
import { DEFAULT_STATS_PERIOD_DAYS, STATS_PERIOD_OPTIONS } from "../_lib/stats-period";
import { CreateAgentCard } from "./create-agent-card";
import { TextAgentCard } from "./text-agent-card";

const CREATE_HREF = "/dashboard/agents/create/text";

export const TextAgentsView = () => {
  const [days, setDays] = useState(DEFAULT_STATS_PERIOD_DAYS);
  const { data, isLoading, error, refetch } = useChatAgents(days);
  const setEnabled = useSetChatAgentEnabled();

  const handleToggle = (agent: ChatAgent): void => {
    const enabled = !isChatAgentActive(agent);
    setEnabled.mutate(
      { channels: getToggleChannels(agent), enabled },
      {
        onSuccess: () => toast.success(enabled ? "Агента активовано" : "Агента призупинено"),
        onError: (mutationError) => handleMutationError(mutationError, CHAT_ERROR_MESSAGES),
      }
    );
  };

  if (isLoading) return <PageLoading message="Завантажуємо агентів..." />;
  if (error || !data) return <PageError message={error?.message} onRetry={refetch} />;

  const { items: agents, total, max_agents: maxAgents } = data;
  const isLimitReached = isAgentLimitReached(total, maxAgents);

  if (agents.length === 0) {
    return (
      <PageEmpty
        icon={Bot}
        title="Агентів ще немає"
        description={<p>Створіть свого першого AI текстового агента</p>}
        action={
          <Link className={buttonVariants()} href={CREATE_HREF}>
            <Plus aria-hidden="true" />
            Створити агента
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect
          label="Період статистики"
          value={days}
          options={STATS_PERIOD_OPTIONS}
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
            title="Створити агента"
            description="Підключіть свій Telegram, напишіть інструкцію, і агент почне відповідати"
          />
        )}
      </div>
      <p className="text-muted-foreground text-sm">
        Показано 1-{agents.length} з {total} агентів
        {isLimitReached && ` · досягнуто ліміт: ${maxAgents}`}
      </p>
    </div>
  );
};
