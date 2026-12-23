"use client";

import { useTranslations } from "next-intl";

import { FilterSelect } from "@/components/dashboard";
import { useAgents, useNumbers } from "@dashboard/hooks";

const PERIOD_DAYS = [7, 30, 90] as const;

export interface OverviewFilterState {
  days: number;
  agentId: number;
  numberId: number;
}

interface OverviewFiltersProps {
  value: OverviewFilterState;
  onChange: (value: OverviewFilterState) => void;
}

export const OverviewFilters = ({ value, onChange }: OverviewFiltersProps) => {
  const t = useTranslations("overview.filters");
  const tFields = useTranslations("common.fields");
  const tUnits = useTranslations("common.units");
  const { data: agents = [] } = useAgents();
  const { data: numbers = [] } = useNumbers();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <FilterSelect
        label={t("period")}
        value={value.days}
        options={PERIOD_DAYS.map((days) => ({
          value: days,
          label: tUnits("daysCount", { count: days }),
        }))}
        onChange={(days) => onChange({ ...value, days })}
      />
      <FilterSelect
        label={tFields("agent")}
        allLabel={t("allAgents")}
        value={value.agentId}
        options={agents.map((agent) => ({ value: agent.id, label: agent.name }))}
        onChange={(agentId) => onChange({ ...value, agentId })}
      />
      <FilterSelect
        label={tFields("number")}
        allLabel={t("allNumbers")}
        value={value.numberId}
        options={numbers.map((number) => ({ value: number.id, label: number.phone }))}
        onChange={(numberId) => onChange({ ...value, numberId })}
      />
    </div>
  );
};
