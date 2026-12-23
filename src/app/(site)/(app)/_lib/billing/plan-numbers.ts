import type { BillingPlan } from "@dashboard/types";

import type { PlanText } from "./plan-text";

export const formatPlanNumbers = (
  { numbers, pool_numbers }: BillingPlan,
  { t, units, format }: PlanText
): string | null => {
  if (numbers === undefined) return null;

  const total = numbers === 0 ? t("numbers.unlimited") : units("numbersCount", { count: numbers });
  if (!pool_numbers) return total;

  return t("numbers.withPool", { total, pool: format.number(pool_numbers) });
};
