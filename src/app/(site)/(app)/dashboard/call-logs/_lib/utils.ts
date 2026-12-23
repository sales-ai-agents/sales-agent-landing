import { format } from "date-fns";

import { LOCALE_META, type AppLocale } from "@/lib/i18n/config";
import type { Agent } from "@dashboard/types";

const SECONDS_PER_MINUTE = 60;
const BILLED_MINUTES_FRACTION_DIGITS = 1;

export const toDateString = (date: Date) => {
  return format(date, "yyyy-MM-dd");
};

export const resolveAgentName = (agentId: number | null, agents: Agent[]): string => {
  if (!agentId) return "—";
  return agents.find((a) => a.id === agentId)?.name ?? "—";
};

export const formatBilledMinutes = (billedSec: number | null, locale: AppLocale): string => {
  if (billedSec === null) return "—";
  return new Intl.NumberFormat(LOCALE_META[locale].intl, {
    style: "unit",
    unit: "minute",
    unitDisplay: "short",
    minimumFractionDigits: BILLED_MINUTES_FRACTION_DIGITS,
    maximumFractionDigits: BILLED_MINUTES_FRACTION_DIGITS,
  }).format(billedSec / SECONDS_PER_MINUTE);
};
