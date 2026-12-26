"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { useBillingPlans } from "@dashboard/hooks";

interface PlanMiniProps {
  onNavigate?: () => void;
}

export const PlanMini = ({ onNavigate }: PlanMiniProps) => {
  const t = useTranslations("shell.sidebar.plan");
  const { data: billing } = useBillingPlans();
  const isTrial = billing?.current === "trial";
  const currentTitle = billing?.plans.find((plan) => plan.key === billing.current)?.title;
  const daysLeft = billing?.days_left;
  const heading = (() => {
    if (!billing) return "—";
    if (!isTrial) return currentTitle ?? billing.current;
    if (daysLeft != null && daysLeft >= 0) return t("trialDaysLeft", { count: daysLeft });
    return billing.expired ? t("trialEnded") : t("trial");
  })();

  return (
    <div className="bg-primary flex flex-col gap-1 rounded-3xl p-4">
      <span className="caption text-primary-foreground">{t("caption")}</span>
      <b className="font-heading text-primary-foreground text-lg">{heading}</b>
      <Link
        href="/dashboard/billing"
        onClick={onNavigate}
        className="text-primary-foreground mt-1 inline-flex items-center gap-1 text-sm font-medium hover:underline"
      >
        {isTrial ? t("choose") : t("change")}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
};
