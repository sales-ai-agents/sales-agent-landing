"use client";

import Link from "next/link";
import { Info, Mic, Pause, Pencil, PhoneOutgoing, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Button,
  Card,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  buttonVariants,
} from "@/components/ui";
import { VoiceWave } from "@/components/dashboard";
import { useFormatters } from "@/lib/hooks";
import type { TranslationKey, Translator } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";
import type { Agent } from "@dashboard/types";
import { AgentIdentity } from "./agent-identity";
import { AgentMetric } from "./agent-metric";

export interface AgentCardProps {
  agent: Agent;
  onToggle: () => void;
  onTest: () => void;
  onStartCampaign: () => void;
}

const getTestTooltip = (t: Translator<"agents">, { can_test, can_test_reason }: Agent): string => {
  if (can_test) return t("testCall.description");
  const reasonKey = `card.testUnavailable.reasons.${can_test_reason}` as TranslationKey<"agents">;
  return can_test_reason && t.has(reasonKey) ? t(reasonKey) : t("card.testUnavailable.default");
};

const WAVE_BARS = 40;
const PERCENT = 100;
const EMPTY_VALUE = "—";

const formatPercent = (value: number | null | undefined): string =>
  value != null ? `${Math.round(value)}%` : EMPTY_VALUE;

const AgentMetrics = ({ stats }: { stats: Agent["stats"] }) => {
  const t = useTranslations("agents.card.metrics");
  const format = useFormatters();
  const minutesShare = stats?.minutes_share_pct;
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <AgentMetric label={t("totalCalls")} value={format.number(stats?.total_calls ?? 0)} />
        <AgentMetric label={t("efficiency")} value={formatPercent(stats?.efficiency_pct)} />
        <AgentMetric
          label={t("timeSaved")}
          value={format.timeSaved(stats?.talk_minutes_saved ?? 0)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t("minutesUsed")}</span>
          <span className="font-mono">
            <b>{format.minutes(stats?.minutes_used ?? 0)}</b>{" "}
            <span className="text-muted-foreground">· {formatPercent(minutesShare)}</span>
          </span>
        </div>
        <VoiceWave fraction={(minutesShare ?? 0) / PERCENT} bars={WAVE_BARS} />
      </div>
    </>
  );
};

const TestButton = ({
  canTest,
  tooltip,
  onTest,
}: {
  canTest: boolean;
  tooltip: string;
  onTest: () => void;
}) => {
  const t = useTranslations("agents.card.actions");

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-disabled={!canTest}
            onClick={canTest ? onTest : undefined}
            className={cn(!canTest && "cursor-default opacity-50")}
          />
        }
      >
        <Mic aria-hidden="true" />
        {t("test")}
        <Info className="size-3 opacity-60" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
};

export const AgentCard = ({ agent, onToggle, onTest, onStartCampaign }: AgentCardProps) => {
  const t = useTranslations("agents");
  const tCommon = useTranslations("common.actions");
  const isActive = agent.is_active;
  const canTest = agent.can_test ?? false;
  const tooltip = getTestTooltip(t, agent);

  return (
    <Card className="flex flex-col gap-5 p-6">
      <AgentIdentity name={agent.name} id={agent.id} isActive={isActive} />
      <AgentMetrics stats={agent.stats} />
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <Link
          className={buttonVariants({ variant: "ghost", size: "sm" })}
          href={`/dashboard/agents/${agent.id}/edit`}
        >
          <Pencil aria-hidden="true" />
          {tCommon("edit")}
        </Link>
        <TestButton canTest={canTest} tooltip={tooltip} onTest={onTest} />
        {agent.call_direction === "outbound" && (
          <Button type="button" variant="ghost" size="sm" onClick={onStartCampaign}>
            <PhoneOutgoing aria-hidden="true" />
            {t("card.actions.startCampaign")}
          </Button>
        )}
        <Button type="button" variant="ghost" size="sm" onClick={onToggle}>
          {isActive ? (
            <>
              <Pause aria-hidden="true" />
              {t("card.actions.pause")}
            </>
          ) : (
            <>
              <Play aria-hidden="true" />
              {t("card.actions.activate")}
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};
