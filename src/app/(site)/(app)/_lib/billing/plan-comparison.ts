import type { BillingPlan } from "@dashboard/types";

import { formatIntegrations, formatSupport, getPlanCapabilities } from "./plan-capabilities";
import type { PlanCapabilities } from "./plan-capabilities";
import { formatPlanNumbers } from "./plan-numbers";
import type { PlanText } from "./plan-text";

export type PlanComparisonIcon =
  | "minutes"
  | "agents"
  | "phoneNumbers"
  | "callLog"
  | "csvCampaigns"
  | "webhooks"
  | "integrations"
  | "support"
  | "businessProcess";

export interface PlanComparisonValue {
  text?: string;
  included?: boolean;
}

export interface PlanComparisonRow {
  key: string;
  icon: PlanComparisonIcon;
  label: string;
  current: PlanComparisonValue;
  next: PlanComparisonValue;
  diff?: string;
}

const formatAgents = (agents: number, { t, format }: PlanText): string =>
  agents === 0
    ? t("comparison.agents.unlimited")
    : t("comparison.agents.upTo", { count: format.number(agents) });

interface ComparisonContext {
  text: PlanText;
  hasCurrent: boolean;
  current: PlanCapabilities;
  next: PlanCapabilities;
}

type CapabilityText = (capabilities: PlanCapabilities) => string;
type CapabilityFlag = (capabilities: PlanCapabilities) => boolean;

const rowLabel = ({ t }: PlanText, icon: PlanComparisonIcon): string =>
  t(`comparison.labels.${icon}`);

const textRow = (
  context: ComparisonContext,
  icon: PlanComparisonIcon,
  select: CapabilityText
): PlanComparisonRow => ({
  key: icon,
  icon,
  label: rowLabel(context.text, icon),
  current: { text: context.hasCurrent ? select(context.current) : undefined },
  next: { text: select(context.next) },
});

const flagRow = (
  context: ComparisonContext,
  icon: PlanComparisonIcon,
  select: CapabilityFlag
): PlanComparisonRow => ({
  key: icon,
  icon,
  label: rowLabel(context.text, icon),
  current: { included: context.hasCurrent ? select(context.current) : undefined },
  next: { included: select(context.next) },
});

export const isDifferentComparisonRow = (row: PlanComparisonRow) =>
  row.current.text !== row.next.text || row.current.included !== row.next.included;

export const getPlanComparisonRows = (
  currentPlan: BillingPlan | undefined,
  nextPlan: BillingPlan,
  text: PlanText
): PlanComparisonRow[] => {
  const { t, format } = text;
  const context: ComparisonContext = {
    text,
    hasCurrent: !!currentPlan,
    current: getPlanCapabilities(currentPlan),
    next: getPlanCapabilities(nextPlan),
  };
  const minutesDiff = currentPlan ? nextPlan.minutes - currentPlan.minutes : 0;

  return [
    {
      key: "minutes",
      icon: "minutes",
      label: rowLabel(text, "minutes"),
      current: { text: currentPlan && format.minutes(currentPlan.minutes) },
      next: { text: format.minutes(nextPlan.minutes) },
      diff: minutesDiff > 0 ? `+${format.minutes(minutesDiff)}` : undefined,
    },
    {
      key: "agents",
      icon: "agents",
      label: rowLabel(text, "agents"),
      current: { text: currentPlan && formatAgents(currentPlan.agents, text) },
      next: { text: formatAgents(nextPlan.agents, text) },
    },
    {
      key: "phoneNumbers",
      icon: "phoneNumbers",
      label: rowLabel(text, "phoneNumbers"),
      current: { text: (currentPlan && formatPlanNumbers(currentPlan, text)) ?? undefined },
      next: { text: formatPlanNumbers(nextPlan, text) ?? undefined },
    },
    flagRow(context, "callLog", (c) => c.callLog),
    flagRow(context, "csvCampaigns", (c) => c.csvCampaigns),
    flagRow(context, "webhooks", (c) => c.webhooks),
    textRow(context, "integrations", (c) => formatIntegrations(t, c.integrations)),
    textRow(context, "support", (c) => formatSupport(t, c.support)),
    flagRow(context, "businessProcess", (c) => c.businessProcess),
  ];
};
