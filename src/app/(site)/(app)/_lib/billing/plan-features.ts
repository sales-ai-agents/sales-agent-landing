import type { BillingPlan } from "@dashboard/types";

import { formatPlanNumbers } from "./plan-numbers";
import type { PlanText } from "./plan-text";

type Feature = string | null;

type AgentsLimit = "exact" | "upTo";

const formatMinutesFeature = (plan: BillingPlan, { t, format }: PlanText): string =>
  t("features.agentMinutes", { minutes: format.number(plan.minutes) });

const formatAgentsFeature = (
  plan: BillingPlan,
  { t, format }: PlanText,
  limit: AgentsLimit
): string => {
  if (plan.agents === 0) return t("features.agents.unlimited");
  if (limit === "exact" || plan.agents === 1)
    return t("features.agents.count", { count: plan.agents });
  return t("features.agents.upTo", { count: format.number(plan.agents) });
};

const formatPlanBalance = ({ balance_usd }: BillingPlan, { t, format }: PlanText): Feature =>
  balance_usd ? t("features.balanceRefill", { amount: `$${format.number(balance_usd)}` }) : null;

const formatOverage = ({ minute_price_usd }: BillingPlan, { t, format }: PlanText): Feature =>
  minute_price_usd ? t("features.overage", { price: format.usd(minute_price_usd) }) : null;

const buildFeatures = (plan: BillingPlan, text: PlanText): Feature[] => {
  const { t, format } = text;
  const numbers = formatPlanNumbers(plan, text);
  const balance = formatPlanBalance(plan, text);
  const overage = formatOverage(plan, text);

  switch (plan.key) {
    case "start":
      return [
        formatMinutesFeature(plan, text),
        formatAgentsFeature(plan, text, "exact"),
        numbers,
        balance,
        overage,
        t("features.callLog"),
        t("features.callResults"),
        t("features.basicScript"),
      ];
    case "pro":
      return [
        formatMinutesFeature(plan, text),
        formatAgentsFeature(plan, text, "upTo"),
        numbers,
        balance,
        overage,
        t("features.allIntegrations"),
        t("features.prioritySupport"),
      ];
    default:
      return [
        t("features.callMinutes", { minutes: format.number(plan.minutes) }),
        formatAgentsFeature(plan, text, "upTo"),
        numbers,
        overage,
      ];
  }
};

export const getPlanFeatures = (plan: BillingPlan, text: PlanText): string[] =>
  buildFeatures(plan, text).filter((feature): feature is string => feature !== null);
