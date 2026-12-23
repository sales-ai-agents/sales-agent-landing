"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { subDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";

import { Clock, Phone, Target, Upload } from "lucide-react";
import {
  PageError,
  PageHead,
  PageLoading,
  ProgressRing,
  SectionCard,
  StatCard,
} from "@/components/dashboard";
import { Button, buttonVariants } from "@/components/ui";
import { useAgents, useBalance, useCallLogs, useStats } from "@dashboard/hooks";
import { apiUrl } from "@/lib/api-config";
import { useFormatters } from "@/lib/hooks";
import { LOCALE_META } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { toDateString } from "./call-logs/_lib/utils";
import { ActivityCard } from "./_components/activity-card";
import { AgentEfficiencyRow } from "./_components/agent-efficiency-row";
import { FeedbackBanner } from "./_components/feedback/feedback-banner";
import { MinutesTile } from "./_components/minutes-tile";
import { OverviewFilters, type OverviewFilterState } from "./_components/overview-filters";
import { RecentCallsCard } from "./_components/recent-calls-card";
import { Sparkline } from "./_components/sparkline";
import { WeekBars } from "./_components/week-bars";

const RECENT_CALLS_LIMIT = 4;
const EFFICIENCY_AGENTS_LIMIT = 3;
const MINUTES_PER_HOUR = 60;
const PERCENT = 100;
const PERCENT_FRACTION_DIGITS = 1;
const EMPTY_VALUE = "—";
const DEFAULT_FILTERS: OverviewFilterState = { days: 7, agentId: 0, numberId: 0 };

const PERCENT_FORMAT: Intl.NumberFormatOptions = {
  minimumFractionDigits: PERCENT_FRACTION_DIGITS,
  maximumFractionDigits: PERCENT_FRACTION_DIGITS,
};

const renderSmall = (chunks: ReactNode): ReactNode => <small>{chunks}</small>;

const SavedTime = ({ minutes }: { minutes: number }) => {
  const t = useTranslations("overview.stats.timeSaved");
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = Math.round(minutes % MINUTES_PER_HOUR);
  if (hours === 0) return t.rich("minutes", { minutes: rest, small: renderSmall });
  return t.rich("hoursMinutes", { hours, minutes: rest, small: renderSmall });
};

const DashboardPage = () => {
  const t = useTranslations("overview");
  const format = useFormatters();
  const locale = useLocale();
  const [filters, setFilters] = useState<OverviewFilterState>(DEFAULT_FILTERS);
  const { days, agentId, numberId } = filters;

  const stats = useStats(days, { agent_id: agentId, number_id: numberId });
  const { data: balance } = useBalance();
  const { data: agents = [] } = useAgents({ stats: true, days });
  const { data: callsData } = useCallLogs({
    limit: RECENT_CALLS_LIMIT,
    ...(agentId && { agent_id: agentId }),
  });

  if (stats.isLoading) return <PageLoading message={t("loading")} />;
  if (stats.error) return <PageError error={stats.error} onRetry={stats.refetch} />;
  if (!stats.data) return null;

  const { data } = stats;
  const recentCalls = callsData?.calls ?? [];
  const totalCalls = data.period.total_calls;
  const goals = data.period.successful_calls;
  const goalsPercent = totalCalls > 0 ? (goals / totalCalls) * PERCENT : 0;
  const previousLabel = t("stats.previousPeriod", { count: days });
  const averageCost = data.avg_call_usd === null ? EMPTY_VALUE : format.usd(data.avg_call_usd);

  const handleExport = (): void => {
    const exportUrl = apiUrl.callsExport({
      date_from: toDateString(subDays(new Date(), days - 1)),
      date_to: toDateString(new Date()),
      ...(agentId && { agent_id: agentId }),
      ...(numberId && { number_id: numberId }),
    });
    window.open(exportUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHead
        word={t("head.word")}
        title={t("head.title")}
        description={t("head.description")}
        actions={
          <Button variant="outline" onClick={handleExport}>
            <Upload aria-hidden="true" />
            {t("exportFiltered")}
          </Button>
        }
      />
      <FeedbackBanner />
      <OverviewFilters value={filters} onChange={setFilters} />
      <div id="onboarding-stats-cards" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MinutesTile stats={data} balance={balance} />
        <StatCard
          icon={Phone}
          title={t("stats.totalCalls.title")}
          value={format.number(totalCalls)}
          subtitle={t("stats.totalCalls.averageCost", { cost: averageCost })}
          delta={data.delta_pct.total_calls}
          deltaLabel={previousLabel}
          footer={<WeekBars days={data.by_day} />}
        />
        <StatCard
          icon={Clock}
          title={t("stats.timeSaved.title")}
          value={<SavedTime minutes={data.period.talk_minutes_saved} />}
          subtitle={t("stats.timeSaved.period", { count: days })}
          delta={data.delta_pct.talk_minutes_saved}
          deltaLabel={previousLabel}
          footer={<Sparkline days={data.by_day} />}
        />
        <StatCard
          icon={Target}
          tone="warning"
          title={t("stats.goals.title")}
          value={format.number(goals)}
          subtitle={t("stats.goals.share", {
            percent: goalsPercent.toLocaleString(LOCALE_META[locale].intl, PERCENT_FORMAT),
          })}
          delta={data.delta_pct.successful_calls}
          deltaLabel={previousLabel}
          corner={<ProgressRing percent={goalsPercent} />}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <ActivityCard data={data.by_day} />
        <SectionCard
          caption={t("efficiency.caption")}
          action={
            <Link
              className="text-primary text-sm font-medium hover:underline"
              href="/dashboard/agents"
            >
              {t("efficiency.allAgents")}
            </Link>
          }
          contentClassName="flex flex-col gap-4"
        >
          {agents.slice(0, EFFICIENCY_AGENTS_LIMIT).map((agent, index) => (
            <AgentEfficiencyRow key={agent.id} agent={agent} index={index} periodDays={days} />
          ))}
          {agents.length === 0 && (
            <p className="text-muted-foreground text-sm">{t("efficiency.empty")}</p>
          )}
          <Link
            className={cn(buttonVariants({ variant: "outline" }), "mt-2 w-full")}
            href="/dashboard/agents"
          >
            {t("efficiency.viewAll")}
          </Link>
        </SectionCard>
      </div>
      <RecentCallsCard calls={recentCalls} agents={agents} />
    </div>
  );
};
export default DashboardPage;
