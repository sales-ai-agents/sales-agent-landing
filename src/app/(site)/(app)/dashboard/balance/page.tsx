"use client";

import { useState } from "react";
import Link from "next/link";

import { Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { PageError, PageHead, PageLoading, TopUpDialog } from "@/components/dashboard";
import { Button, Card } from "@/components/ui";
import { useBalance, useBillingPlans, useStats } from "@dashboard/hooks";
import { useFormatters } from "@/lib/hooks";
import { LOCALE_META } from "@/lib/i18n/config";
import { FeedbackBanner } from "../_components/feedback/feedback-banner";
import { BalanceHero } from "./_components/balance-hero";
import { LedgerList } from "./_components/ledger-list";
import { PlanMinutesCard } from "./_components/plan-minutes-card";
import { SpendOptions } from "./_components/spend-options";

const BalancePage = () => {
  const t = useTranslations("balance");
  const units = useTranslations("common.units");
  const locale = useLocale();
  const format = useFormatters();
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const balanceQuery = useBalance();
  const { data: stats } = useStats();
  const { data: plans } = useBillingPlans();

  if (balanceQuery.isLoading) return <PageLoading message={t("page.loading")} />;
  if (balanceQuery.error) {
    return <PageError error={balanceQuery.error} onRetry={balanceQuery.refetch} />;
  }
  if (!balanceQuery.data) return null;

  const balance = balanceQuery.data;
  const extraMinutes = Math.max(0, Math.floor(balance.balance_usd / balance.minute_price_usd));
  const extraNumbers = Math.max(
    0,
    Math.floor(balance.balance_usd / balance.extra_number_price_usd)
  );
  const minutesLeftFraction =
    stats && stats.minutes_limit > 0 ? stats.minutes_left / stats.minutes_limit : 0;
  const runway =
    stats?.minutes_runway_days == null
      ? "—"
      : `~${units("daysCount", { count: Math.round(stats.minutes_runway_days) })}`;

  const planBonuses = (plans?.plans ?? [])
    .filter((plan) => !plan.coming_soon && plan.balance_usd)
    .map((plan) => `${format.usd(plan.balance_usd ?? 0)} (${plan.title})`);
  const planBonusHint =
    planBonuses.length > 0
      ? t("planBonus.hintWithAmounts", {
          amounts: new Intl.ListFormat(LOCALE_META[locale].intl, { type: "disjunction" }).format(
            planBonuses
          ),
        })
      : t("planBonus.hint");

  return (
    <div className="flex flex-col gap-6">
      <PageHead
        word={t("page.headWord")}
        title={t("page.title")}
        description={t("page.description")}
        tone="b"
        actions={
          <Button onClick={() => setIsTopUpOpen(true)}>
            <Plus aria-hidden="true" />
            {t("page.topUp")}
          </Button>
        }
      />
      <FeedbackBanner />
      <div className="grid gap-4 lg:grid-cols-2">
        <BalanceHero
          balanceUsd={balance.balance_usd}
          extraMinutes={extraMinutes}
          extraNumbers={extraNumbers}
          extraNumberPriceUsd={balance.extra_number_price_usd}
          onTopUp={() => setIsTopUpOpen(true)}
        />
        <PlanMinutesCard
          minutesLeft={stats ? stats.minutes_left : null}
          minutesLimit={stats ? stats.minutes_limit : null}
          fraction={minutesLeftFraction}
          minutePriceUsd={balance.minute_price_usd}
          runway={runway}
        />
      </div>
      <h2 className="font-heading px-1 pt-2 text-2xl">{t("page.spendTitle")}</h2>
      <SpendOptions
        minutePriceUsd={balance.minute_price_usd}
        extraNumberPriceUsd={balance.extra_number_price_usd}
        alertBelowUsd={balance.alert_below_usd}
        alertOptionsUsd={balance.alert_options_usd}
      />
      <Card className="flex flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <b className="font-heading text-lg">{t("planBonus.title")}</b>
          <Link
            className="text-primary text-sm font-medium hover:underline"
            href="/dashboard/billing"
          >
            {t("planBonus.plansLink")}
          </Link>
        </div>
        <p className="text-muted-foreground text-sm">
          {balance.plan_balance_usd > 0
            ? t("planBonus.refillTo", { amount: format.usd(balance.plan_balance_usd) })
            : planBonusHint}
        </p>
      </Card>
      <LedgerList ledger={balance.ledger} />
      {isTopUpOpen && <TopUpDialog onClose={() => setIsTopUpOpen(false)} />}
    </div>
  );
};

export default BalancePage;
