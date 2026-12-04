"use client";

import { PageHead } from "@/components/dashboard";
import { useAgents, useChatAgents } from "@dashboard/hooks";
import type { AgentType } from "../_lib/agent-type";
import { DEFAULT_STATS_PERIOD_DAYS } from "../_lib/stats-period";
import { AgentTypeSwitch } from "./agent-type-switch";
import { TextAgentsView } from "./text-agents-view";
import { VoiceAgentsView } from "./voice-agents-view";

interface AgentsOverviewProps {
  type: AgentType;
}

const HEAD_DESCRIPTIONS: Record<AgentType, string> = {
  voice: "Керуйте вашими голосовими ШІ-агентами",
  text: "Текстові агенти відповідають вашим клієнтам у Telegram 24/7",
};

const VOICE_STATS_OPTIONS = { stats: true, days: DEFAULT_STATS_PERIOD_DAYS } as const;

export const AgentsOverview = ({ type }: AgentsOverviewProps) => {
  const { data: voiceAgents } = useAgents(VOICE_STATS_OPTIONS);
  const { data: textAgents } = useChatAgents(DEFAULT_STATS_PERIOD_DAYS);

  return (
    <div className="flex flex-col gap-6">
      <PageHead word="агенти" title="Агенти" description={HEAD_DESCRIPTIONS[type]} tone="b" />
      <AgentTypeSwitch
        active={type}
        voiceCount={voiceAgents?.length}
        textCount={textAgents?.total}
      />
      {type === "text" ? <TextAgentsView /> : <VoiceAgentsView />}
    </div>
  );
};
