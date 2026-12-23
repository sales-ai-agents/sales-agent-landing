import { useMemo } from "react";
import { useLocale } from "next-intl";

import { createFormatters, type Formatters } from "@/lib/i18n/formatters";

export const useFormatters = (): Formatters => {
  const locale = useLocale();
  return useMemo(() => createFormatters(locale), [locale]);
};
