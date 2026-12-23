import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import type { BillingPeriod, BillingPlan } from "@dashboard/types";

interface BillingCycleSelectorProps {
  cycle: BillingPeriod;
  currentPlan?: BillingPlan;
  isTrial: boolean;
  onChange: (cycle: BillingPeriod) => void;
}

const MONTHS_IN_YEAR = 12;

interface CycleOptionProps {
  value: BillingPeriod;
  selected: boolean;
  title: ReactNode;
  children: ReactNode;
}

const CycleOption = ({ value, selected, title, children }: CycleOptionProps) => (
  <label
    className={cn(
      "border-border hover:bg-muted/40 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors",
      selected && "border-primary bg-primary/5"
    )}
  >
    <RadioGroupItem value={value} className="mt-1" />
    <span className="flex flex-col gap-1">
      <b className="flex flex-wrap items-center gap-2 font-medium">{title}</b>
      {children}
    </span>
  </label>
);

export const BillingCycleSelector = ({
  cycle,
  currentPlan,
  isTrial,
  onChange,
}: BillingCycleSelectorProps) => {
  const t = useTranslations("billing");
  const units = useTranslations("common.units");
  const format = useFormatters();
  const annualPlan = currentPlan?.year;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("cycle.title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={cycle}
          onValueChange={(value) => onChange(value as BillingPeriod)}
          aria-label={t("cycle.ariaLabel")}
          className="md:grid-cols-2"
        >
          <CycleOption value="month" selected={cycle === "month"} title={t("cycle.month.title")}>
            {currentPlan && (
              <>
                <span className="font-heading text-lg tabular-nums">
                  {t("pricing.per.month", { price: format.usd(currentPlan.price_usd) })}
                </span>
                <small className="text-muted-foreground">
                  {t("cycle.month.note", { price: format.usd(currentPlan.price_usd) })}
                </small>
              </>
            )}
          </CycleOption>
          <CycleOption
            value="year"
            selected={cycle === "year"}
            title={
              <>
                {t("cycle.year.title")}
                {annualPlan && annualPlan.months_free > 0 && (
                  <Badge variant="success">
                    {t("cycle.year.saving", {
                      months: units("monthsCount", { count: annualPlan.months_free }),
                    })}
                  </Badge>
                )}
              </>
            }
          >
            {annualPlan ? (
              <>
                <span className="font-heading text-lg tabular-nums">
                  {t("pricing.per.year", { price: format.usd(annualPlan.price_usd) })}
                </span>
                <small className="text-muted-foreground">
                  {t("cycle.year.note", {
                    price: format.usd(annualPlan.price_usd / MONTHS_IN_YEAR),
                  })}
                </small>
              </>
            ) : (
              <small className="text-muted-foreground">
                {isTrial ? t("cycle.year.trialHint") : t("cycle.year.unavailable")}
              </small>
            )}
          </CycleOption>
        </RadioGroup>
      </CardContent>
    </Card>
  );
};
