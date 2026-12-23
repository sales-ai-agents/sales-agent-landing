import { useMemo } from "react";
import { useTranslations } from "next-intl";

import type { FilterOption } from "@/components/dashboard";

export const DEFAULT_STATS_PERIOD_DAYS = 7;

const STATS_PERIOD_DAYS = [7, 30, 90] as const;

export const useStatsPeriodOptions = (): FilterOption[] => {
  const t = useTranslations("common.units");

  return useMemo(
    () =>
      STATS_PERIOD_DAYS.map((days) => ({ value: days, label: t("daysCount", { count: days }) })),
    [t]
  );
};
