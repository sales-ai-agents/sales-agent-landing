import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { useFormatters } from "@/lib/hooks";
import type { Formatters } from "@/lib/i18n/formatters";
import type { Translator } from "@/lib/i18n/types";

export interface PlanText {
  t: Translator<"plans">;
  units: Translator<"common.units">;
  format: Formatters;
}

export const usePlanText = (): PlanText => {
  const t = useTranslations("plans");
  const units = useTranslations("common.units");
  const format = useFormatters();

  return useMemo(() => ({ t, units, format }), [t, units, format]);
};
