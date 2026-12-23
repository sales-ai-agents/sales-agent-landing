import { ChartColumn, Phone, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatCard } from "@/components/dashboard";
import { Progress } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { LOCALE_META, type AppLocale } from "@/lib/i18n/config";

interface ContactStatsProps {
  total: number;
  processedThisMonth: number;
  conversionPct: number | null | undefined;
}

const PERCENT = 100;
const PERCENT_FRACTION_DIGITS = 1;

const formatPercent = (locale: AppLocale, value: number): string =>
  new Intl.NumberFormat(LOCALE_META[locale].intl, {
    style: "percent",
    minimumFractionDigits: PERCENT_FRACTION_DIGITS,
    maximumFractionDigits: PERCENT_FRACTION_DIGITS,
  }).format(value / PERCENT);

const formatConversion = (locale: AppLocale, value: number | null | undefined): string =>
  value !== null && value !== undefined ? formatPercent(locale, value) : "—";

export const ContactStats = ({ total, processedThisMonth, conversionPct }: ContactStatsProps) => {
  const t = useTranslations("contacts.stats");
  const locale = useLocale();
  const format = useFormatters();
  const share = total > 0 ? (processedThisMonth / total) * PERCENT : 0;
  const subtitle =
    total > 0
      ? t("processed.share", { share: formatPercent(locale, share) })
      : t("processed.ofTotal");
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard
        icon={Users}
        title={t("total.title")}
        value={format.number(total)}
        subtitle={t("total.subtitle")}
      />
      <StatCard
        icon={Phone}
        title={t("processed.title")}
        value={
          <>
            {format.number(processedThisMonth)} <small>/ {format.number(total)}</small>
          </>
        }
        subtitle={subtitle}
        footer={<Progress value={Math.min(PERCENT, share)} aria-label={t("processed.title")} />}
      />
      <StatCard
        icon={ChartColumn}
        tone="warning"
        title={t("conversion.title")}
        value={formatConversion(locale, conversionPct)}
        subtitle={t("conversion.subtitle")}
      />
    </div>
  );
};
