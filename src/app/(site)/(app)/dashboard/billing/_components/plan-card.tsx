import { Bot, ChartColumn, Check, Clock, Phone, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { VoiceWave } from "@/components/dashboard";
import { Badge, Button, Card } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { getPlanFeatures, usePlanText } from "@dashboard/billing";
import type { BillingPlan } from "@dashboard/types";

interface PlanCardProps {
  plan: BillingPlan;
  isCurrent: boolean;
  cycle?: "month" | "year";
  maxMinutes: number;
  onSelect: () => void;
}

const PLAN_ICONS: Record<string, LucideIcon> = {
  trial: Clock,
  start: Phone,
  pro: ChartColumn,
  pro_plus: Bot,
};

const WAVE_BARS = 30;
const MONTHS_IN_YEAR = 12;

const resolveWaveFraction = (minutes: number, maxMinutes: number): number => {
  if (minutes <= 1 || maxMinutes <= 1) return 0;
  return Math.log10(minutes) / Math.log10(maxMinutes);
};

interface PlanActionProps {
  isPro: boolean;
  isCurrent: boolean;
  isComingSoon: boolean;
  onSelect: () => void;
}

const PlanAction = ({ isPro, isCurrent, isComingSoon, onSelect }: PlanActionProps) => {
  const t = useTranslations("billing.planCard");
  const tStatus = useTranslations("common.status");

  if (isComingSoon || isCurrent) {
    return (
      <Button variant="outline" disabled>
        {isComingSoon ? tStatus("comingSoon") : t("currentPlan")}
      </Button>
    );
  }
  return (
    <Button variant={isPro ? "default" : "outline"} onClick={onSelect}>
      {isPro ? t("upgradeToPro") : t("select")}
    </Button>
  );
};

export const PlanCard = ({
  plan,
  isCurrent,
  cycle = "month",
  maxMinutes,
  onSelect,
}: PlanCardProps) => {
  const t = useTranslations("billing");
  const tStatus = useTranslations("common.status");
  const format = useFormatters();
  const planText = usePlanText();
  const isComingSoon = plan.coming_soon === true;
  const isAnnual = cycle === "year" && !!plan.year && !isComingSoon;
  const displayPriceUsd = isAnnual ? plan.year!.price_usd : plan.price_usd;
  const features = getPlanFeatures(plan, planText);
  const Icon = PLAN_ICONS[plan.key] ?? ChartColumn;

  return (
    <Card className={cn("flex flex-1 flex-col gap-4 p-6", isCurrent && "ring-primary ring-2")}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="bg-primary/10 text-primary grid size-10 place-items-center rounded-full">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <b className="font-heading flex-1 text-xl">{plan.title}</b>
        {isCurrent && <Badge variant="secondary">{t("planCard.current")}</Badge>}
        {isComingSoon && <Badge variant="muted">{tStatus("comingSoon")}</Badge>}
        {isAnnual && plan.year && plan.year.months_free > 0 && (
          <Badge variant="success">
            {t("planCard.monthsSaving", { months: format.number(plan.year.months_free) })}
          </Badge>
        )}
      </div>
      <div className="flex items-baseline gap-1">
        <b className="font-heading text-4xl tabular-nums">${format.number(displayPriceUsd)}</b>
        <span className="text-muted-foreground">
          {t(isAnnual ? "pricing.suffix.year" : "pricing.suffix.month")}
        </span>
      </div>
      {isAnnual && plan.year && (
        <p className="text-muted-foreground text-xs">
          {t("pricing.perMonthShort", { price: format.usd(displayPriceUsd / MONTHS_IN_YEAR) })}
          {plan.year.saving_usd > 0
            ? ` · ${t("planCard.saving", { amount: format.usd(plan.year.saving_usd) })}`
            : ""}
        </p>
      )}
      {cycle === "year" && !plan.year && !isComingSoon && (
        <p className="text-muted-foreground text-xs">{t("planCard.annualUnavailable")}</p>
      )}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">{t("planCard.callMinutes")}</span>
          <b className="tabular-nums">{format.minutes(plan.minutes)}</b>
        </div>
        <VoiceWave fraction={resolveWaveFraction(plan.minutes, maxMinutes)} bars={WAVE_BARS} />
      </div>
      <PlanAction
        isPro={plan.key === "pro"}
        isCurrent={isCurrent}
        isComingSoon={isComingSoon}
        onSelect={onSelect}
      />
      <ul className="flex flex-col gap-2 text-sm">
        {features.map((feature, index) => (
          <li key={feature} className={cn("flex items-start gap-2", index === 0 && "font-medium")}>
            <Check
              className="text-primary bg-primary/20 mt-0.5 size-4 shrink-0 rounded-full p-1"
              aria-hidden="true"
            />
            {feature}
          </li>
        ))}
      </ul>
    </Card>
  );
};
