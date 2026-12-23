"use client";

import { useState, useCallback, useMemo } from "react";
import { Bot, Loader2, Plus, PhoneCall } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import Link from "next/link";

import {
  Button,
  buttonVariants,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui";
import {
  FilterSelect,
  PageEmpty,
  PageError,
  PageLoading,
  type FilterOption,
} from "@/components/dashboard";
import { useAgents, useToggleAgentStatus, useTestCall } from "@dashboard/hooks";
import { useApiErrorToast } from "@/lib/hooks";
import { LOCALE_META } from "@/lib/i18n/config";
import type { Agent } from "@dashboard/types";
import { DEFAULT_STATS_PERIOD_DAYS, useStatsPeriodOptions } from "../_lib/stats-period";
import { AgentCard } from "./agent-card";
import { CreateAgentCard } from "./create-agent-card";
import { CampaignsSection } from "./campaigns/campaigns-section";
import { StartCampaignDialog } from "./campaigns/start-campaign-dialog";
import { PhoneField } from "./connect-number/phone-field";
import { isValidUaPhone, normalizeUaPhone } from "./connect-number/constants";

const SORT_BY_EFFICIENCY = 0;
const SORT_BY_CALLS = 1;
const SORT_BY_NAME = 2;
const STATUS_ACTIVE = 1;
const STATUS_INACTIVE = 2;
const TYPE_INBOUND = 1;
const TYPE_OUTBOUND = 2;

const applyFilters = (
  agents: Agent[],
  status: number,
  type: number,
  sort: number,
  intlLocale: string
): Agent[] => {
  const filtered = agents.filter((agent) => {
    if (status && agent.is_active !== (status === STATUS_ACTIVE)) return false;
    if (type && agent.call_direction !== (type === TYPE_INBOUND ? "inbound" : "outbound")) {
      return false;
    }
    return true;
  });
  return [...filtered].sort((a, b) => {
    if (sort === SORT_BY_EFFICIENCY) {
      return (b.stats?.efficiency_pct ?? -1) - (a.stats?.efficiency_pct ?? -1);
    }
    if (sort === SORT_BY_CALLS) return (b.stats?.total_calls ?? 0) - (a.stats?.total_calls ?? 0);
    return a.name.localeCompare(b.name, intlLocale);
  });
};

export const VoiceAgentsView = () => {
  const t = useTranslations("agents");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const showApiError = useApiErrorToast();
  const statsPeriodOptions = useStatsPeriodOptions();
  const [days, setDays] = useState(DEFAULT_STATS_PERIOD_DAYS);
  const [statusFilter, setStatusFilter] = useState(0);
  const [typeFilter, setTypeFilter] = useState(0);
  const [sort, setSort] = useState(SORT_BY_EFFICIENCY);
  const { data: agents = [], isLoading, error, refetch } = useAgents({ stats: true, days });

  const toggleStatus = useToggleAgentStatus();
  const testCall = useTestCall();

  const [campaignAgent, setCampaignAgent] = useState<Agent | null>(null);
  const [testPhone, setTestPhone] = useState("");
  const [testDialog, setTestDialog] = useState<{
    agentId: number;
    agentName: string;
  } | null>(null);

  const statusOptions = useMemo<FilterOption[]>(
    () => [
      { value: STATUS_ACTIVE, label: t("voiceList.filters.status.active") },
      { value: STATUS_INACTIVE, label: t("voiceList.filters.status.inactive") },
    ],
    [t]
  );
  const typeOptions = useMemo<FilterOption[]>(
    () => [
      { value: TYPE_INBOUND, label: t("voiceList.filters.type.inbound") },
      { value: TYPE_OUTBOUND, label: t("voiceList.filters.type.outbound") },
    ],
    [t]
  );
  const sortOptions = useMemo<FilterOption[]>(
    () => [
      { value: SORT_BY_CALLS, label: t("voiceList.filters.sort.calls") },
      { value: SORT_BY_NAME, label: t("voiceList.filters.sort.name") },
    ],
    [t]
  );

  const handleToggle = useCallback(
    (agent: Agent) => {
      toggleStatus.mutate(
        { id: agent.id, is_active: !agent.is_active },
        {
          onSuccess: (_data, variables) => {
            toast.success(
              variables.is_active ? t("voiceList.toggled.activated") : t("voiceList.toggled.paused")
            );
          },
          onError: (err) => showApiError(err, "agent"),
        }
      );
    },
    [toggleStatus, t, showApiError]
  );

  const handleDialogOpenChange = useCallback(
    (open: boolean) => {
      if (open || testCall.isPending) return;
      setTestDialog(null);
      setTestPhone("");
    },
    [testCall.isPending]
  );

  const handleTestCall = useCallback(() => {
    if (!testDialog || !isValidUaPhone(testPhone)) return;

    testCall.mutate(
      { agent_id: testDialog.agentId, phone: normalizeUaPhone(testPhone) },
      {
        onSuccess: () => {
          toast.success(t("testCall.started"));
          setTestDialog(null);
          setTestPhone("");
        },
        onError: (err) => showApiError(err, "agent"),
      }
    );
  }, [testDialog, testPhone, testCall, t, showApiError]);

  if (isLoading) return <PageLoading message={t("voiceList.loading")} />;
  if (error) return <PageError error={error} onRetry={refetch} />;
  const visibleAgents = applyFilters(
    agents,
    statusFilter,
    typeFilter,
    sort,
    LOCALE_META[locale].intl
  );

  if (agents.length === 0) {
    return (
      <PageEmpty
        icon={Bot}
        title={t("voiceList.empty.title")}
        description={<p>{t("voiceList.empty.description")}</p>}
        action={
          <Link
            data-tour="createAgent"
            className={buttonVariants()}
            href="/dashboard/agents/create"
          >
            <Plus aria-hidden="true" />
            {t("voiceList.createAgent")}
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <FilterSelect
          label={tCommon("fields.status")}
          allLabel={t("voiceList.filters.status.all")}
          value={statusFilter}
          options={statusOptions}
          onChange={setStatusFilter}
        />
        <FilterSelect
          label={t("voiceList.filters.type.label")}
          allLabel={t("voiceList.filters.type.all")}
          value={typeFilter}
          options={typeOptions}
          onChange={setTypeFilter}
        />
        <FilterSelect
          label={t("voiceList.filters.sort.label")}
          allLabel={t("voiceList.filters.sort.efficiency")}
          value={sort}
          options={sortOptions}
          onChange={setSort}
        />
        <FilterSelect
          label={t("voiceList.filters.period")}
          value={days}
          options={statsPeriodOptions}
          onChange={setDays}
        />
      </div>
      <CampaignsSection />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleAgents.map((agent: Agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onToggle={() => handleToggle(agent)}
            onTest={() => setTestDialog({ agentId: agent.id, agentName: agent.name })}
            onStartCampaign={() => setCampaignAgent(agent)}
          />
        ))}
        <CreateAgentCard
          href="/dashboard/agents/create"
          title={t("voiceList.createAgent")}
          description={t("voiceList.createCardDescription")}
          data-tour="createAgent"
        />
      </div>
      <p className="text-muted-foreground text-sm">
        {t("voiceList.shown", { shown: visibleAgents.length, total: agents.length })}
      </p>
      <StartCampaignDialog agent={campaignAgent} onClose={() => setCampaignAgent(null)} />

      <Dialog
        open={!!testDialog}
        onOpenChange={handleDialogOpenChange}
        disablePointerDismissal={testCall.isPending}
      >
        <DialogContent showCloseButton={!testCall.isPending}>
          <DialogHeader>
            <DialogTitle>{t("testCall.title", { name: testDialog?.agentName ?? "" })}</DialogTitle>
          </DialogHeader>

          {testCall.isPending ? (
            <div
              className="flex flex-col items-center justify-center gap-3 py-10 text-center"
              aria-live="polite"
              aria-busy="true"
            >
              <Loader2 className="text-primary h-8 w-8 animate-spin" aria-hidden="true" />
              <p className="text-sm font-medium">{t("testCall.pending")}</p>
              <p className="text-muted-foreground text-sm">{t("testCall.pendingHint")}</p>
            </div>
          ) : (
            <>
              <p className="text-muted-foreground text-sm">{t("testCall.description")}</p>
              <div className="my-3">
                <PhoneField
                  id="test-call-phone"
                  label={t("testCall.phoneLabel")}
                  value={testPhone}
                  onChange={setTestPhone}
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setTestDialog(null)}>
                  {tCommon("actions.cancel")}
                </Button>
                <Button onClick={handleTestCall} disabled={!isValidUaPhone(testPhone)}>
                  <PhoneCall className="mr-2 h-4 w-4" />
                  {t("testCall.submit")}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
