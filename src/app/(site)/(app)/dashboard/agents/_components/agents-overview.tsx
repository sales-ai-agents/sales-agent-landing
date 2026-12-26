"use client";

import { useTranslations } from "next-intl";

import { PageHead, PageLoading } from "@/components/dashboard";
import { useAgents, useChatAgents } from "@dashboard/hooks";
import type { AgentType } from "../_lib/agent-type";
import { DEFAULT_STATS_PERIOD_DAYS } from "../_lib/stats-period";
import { AgentTypeSwitch } from "./agent-type-switch";
import { QuickStart } from "./quick-start/quick-start";
import { TextAgentsView } from "./text-agents-view";
import { VoiceAgentsView } from "./voice-agents-view";

interface AgentsOverviewProps {
  type: AgentType;
}

const VOICE_STATS_OPTIONS = { stats: true, days: DEFAULT_STATS_PERIOD_DAYS } as const;

export const AgentsOverview = ({ type }: AgentsOverviewProps) => {
  const t = useTranslations("agents");
  const tQuickStart = useTranslations("quickStart.head");
  const voiceAgents = useAgents(VOICE_STATS_OPTIONS);
  const { data: textAgents } = useChatAgents(DEFAULT_STATS_PERIOD_DAYS);
  const isVoice = type === "voice";

  if (isVoice && voiceAgents.isLoading) return <PageLoading message={t("voiceList.loading")} />;

  const isFirstAgent = isVoice && voiceAgents.data?.length === 0;

  return (
    <div className="flex flex-col gap-6">
      {isFirstAgent ? (
        <PageHead
          word={tQuickStart("word")}
          title={tQuickStart("title")}
          description={tQuickStart("description")}
        />
      ) : (
        <PageHead
          word={t("overview.word")}
          title={t("overview.title")}
          description={t(`overview.description.${type}`)}
          tone="b"
        />
      )}
      <AgentTypeSwitch
        active={type}
        voiceCount={voiceAgents.data?.length}
        textCount={textAgents?.total}
      />
      {isFirstAgent && <QuickStart />}
      {!isFirstAgent && (isVoice ? <VoiceAgentsView /> : <TextAgentsView />)}
    </div>
  );
};
