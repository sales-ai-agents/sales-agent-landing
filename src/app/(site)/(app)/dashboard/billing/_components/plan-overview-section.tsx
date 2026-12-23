"use client";

import Link from "next/link";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  Progress,
  buttonVariants,
} from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import type { BillingPlan } from "@dashboard/types";

interface PlanOverviewSectionProps {
  currentPlan?: BillingPlan;
  isTrial: boolean;
  expired: boolean;
  daysLeft: number | null;
  expiresAt: string | null;
  planMinutes: number;
  bonusMinutes: number;
  minutesUsed: number;
  minutesLimit: number;
  minutesLeft: number;
  avgCallUsd: number | null;
  totalCalls: number;
  periodDays: number;
  isStatsLoading: boolean;
  isStatsError: boolean;
  onRetryStats: () => void;
  minutePriceUsd?: number;
  autoCharge: boolean;
  onChangePlan: () => void;
}

const PERCENT = 100;

interface PlanNowProps {
  currentPlan?: BillingPlan;
  isTrial: boolean;
  expired: boolean;
  daysLeft: number | null;
  expiresAt: string | null;
  planMinutes: number;
  autoCharge: boolean;
  onChangePlan: () => void;
}

const PlanNow = ({
  currentPlan,
  isTrial,
  expired,
  daysLeft,
  expiresAt,
  planMinutes,
  autoCharge,
  onChangePlan,
}: PlanNowProps) => {
  const t = useTranslations("billing");
  const units = useTranslations("common.units");
  const format = useFormatters();
  const expiryKey = expired ? "ended" : isTrial || !autoCharge ? "activeUntil" : "nextCharge";

  return (
    <div className="flex flex-col items-start gap-3">
      <span className="caption text-muted-foreground">{t("yourPlan")}</span>
      <div className="flex flex-wrap items-center gap-3">
        <b className="font-heading text-3xl">
          {currentPlan?.title ?? (isTrial ? t("trialPlanName") : "—")}
        </b>
        {isTrial && daysLeft !== null && (
          <Badge variant="warning">
            {t("overview.trialDaysLeft", { days: units("daysCount", { count: daysLeft }) })}
          </Badge>
        )}
      </div>
      <span className="text-muted-foreground">
        {isTrial
          ? t("overview.freePeriod")
          : currentPlan
            ? t("pricing.per.month", { price: `$${format.number(currentPlan.price_usd)}` })
            : t("overview.minutesPerMonth", { minutes: format.minutes(planMinutes) })}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {expired ? (
          <Badge variant="destructive">{t("planStatus.inactive")}</Badge>
        ) : (
          <Badge variant="success">{t("planStatus.active")}</Badge>
        )}
        {expiresAt && (
          <span className="text-muted-foreground text-sm">
            {t(`overview.expiry.${expiryKey}`, { date: format.dateShort(expiresAt) })}
          </span>
        )}
      </div>
      <Button variant="link" className="h-auto p-0" onClick={onChangePlan}>
        {t("overview.changePlan")}
      </Button>
    </div>
  );
};

export const PlanOverviewSection = ({
  currentPlan,
  isTrial,
  expired,
  daysLeft,
  expiresAt,
  planMinutes,
  bonusMinutes,
  minutesUsed,
  minutesLimit,
  minutesLeft,
  avgCallUsd,
  totalCalls,
  periodDays,
  isStatsLoading,
  isStatsError,
  onRetryStats,
  minutePriceUsd,
  autoCharge,
  onChangePlan,
}: PlanOverviewSectionProps) => {
  const t = useTranslations("billing.overview");
  const units = useTranslations("common.units");
  const format = useFormatters();
  const usagePercent =
    minutesLimit > 0 ? Math.min((minutesUsed / minutesLimit) * PERCENT, PERCENT) : 0;
  const hasDaysLeft = daysLeft != null && daysLeft >= 0;

  return (
    <Card className="grid gap-8 p-8 lg:grid-cols-3">
      <PlanNow
        currentPlan={currentPlan}
        isTrial={isTrial}
        expired={expired}
        daysLeft={hasDaysLeft ? daysLeft : null}
        expiresAt={expiresAt}
        planMinutes={planMinutes}
        autoCharge={autoCharge}
        onChangePlan={onChangePlan}
      />
      <div className="flex flex-col gap-3">
        <span className="caption text-muted-foreground">{t("usage.title")}</span>
        {isStatsLoading ? (
          <b className="font-heading text-3xl">…</b>
        ) : isStatsError ? (
          <Button variant="link" className="h-auto justify-start p-0" onClick={onRetryStats}>
            {t("usage.loadError")}
          </Button>
        ) : (
          <>
            <b className="font-heading text-3xl tabular-nums">
              {format.number(Math.round(minutesUsed))}{" "}
              <span className="text-muted-foreground text-lg">
                / {format.minutes(minutesLimit)}
              </span>
            </b>
            <Progress value={usagePercent} aria-label={t("usage.progressLabel")} />
            <span className="text-muted-foreground text-sm">
              {minutesUsed > 0
                ? t("usage.minutesLeft", { minutes: format.minutes(minutesLeft) })
                : t("usage.noCalls")}
              {bonusMinutes > 0 &&
                ` · ${t("usage.bonusMinutes", { minutes: format.number(bonusMinutes) })}`}
            </span>
            <Alert variant="info" className="mt-1">
              <Info aria-hidden="true" />
              <AlertDescription>
                <p>
                  {minutePriceUsd === undefined
                    ? t("usage.overage")
                    : t("usage.overageWithPrice", { price: format.usd(minutePriceUsd) })}
                </p>
                <Link
                  className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "mt-2")}
                  href="/dashboard/balance"
                >
                  {t("usage.goToBalance")}
                </Link>
              </AlertDescription>
            </Alert>
          </>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <span className="caption text-muted-foreground">{t("avgCost.title")}</span>
        {isStatsLoading ? (
          <b className="font-heading text-3xl">…</b>
        ) : (
          <>
            <b className="font-heading text-3xl tabular-nums">
              {avgCallUsd != null ? format.usd(avgCallUsd) : "—"}
            </b>
            <span className="text-muted-foreground text-sm">
              {totalCalls > 0 ? t("avgCost.calculated") : t("avgCost.noData")}
            </span>
            <span className="text-muted-foreground text-sm">
              {t("avgCost.period", { days: units("daysCount", { count: periodDays }) })}
            </span>
          </>
        )}
      </div>
    </Card>
  );
};
