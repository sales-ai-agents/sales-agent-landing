import { Check, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Checkbox, DialogTitle, Separator } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { getPlanFeatures, usePlanText } from "@dashboard/billing";
import type { BillingPeriod, BillingPlan } from "@dashboard/types";

interface CheckoutSummaryStepProps {
  plan: BillingPlan;
  period: BillingPeriod;
  saveCard: boolean;
  autoRenew: boolean;
  isProcessing: boolean;
  onSaveCardChange: (value: boolean) => void;
  onAutoRenewChange: (value: boolean) => void;
  onProceed: () => void;
  onBack: () => void;
}

const resolvePriceUsd = (plan: BillingPlan, isYear: boolean): number =>
  isYear && plan.year ? plan.year.price_usd : plan.price_usd;

export const CheckoutSummaryStep = ({
  plan,
  period,
  saveCard,
  autoRenew,
  isProcessing,
  onSaveCardChange,
  onAutoRenewChange,
  onProceed,
  onBack,
}: CheckoutSummaryStepProps) => {
  const t = useTranslations("billing.changePlan.checkout");
  const tActions = useTranslations("common.actions");
  const isYear = period === "year";
  const priceUsd = resolvePriceUsd(plan, isYear);

  return (
    <div className="space-y-6 p-4">
      <DialogTitle className="sr-only">{t("title", { plan: plan.title })}</DialogTitle>
      <div className="grid gap-4 md:grid-cols-3">
        <SelectedPlanCard plan={plan} priceUsd={priceUsd} period={period} onChange={onBack} />
        <div className="md:col-span-2">
          <PaymentPanel
            priceUsd={priceUsd}
            period={period}
            saveCard={saveCard}
            autoRenew={autoRenew}
            isProcessing={isProcessing}
            onSaveCardChange={onSaveCardChange}
            onAutoRenewChange={onAutoRenewChange}
            onProceed={onProceed}
          />
        </div>
      </div>
      <Button variant="outline" onClick={onBack} className="w-full sm:w-auto">
        ← {tActions("back")}
      </Button>
    </div>
  );
};

interface SelectedPlanCardProps {
  plan: BillingPlan;
  priceUsd: number;
  period: BillingPeriod;
  onChange: () => void;
}

const SelectedPlanCard = ({ plan, priceUsd, period, onChange }: SelectedPlanCardProps) => {
  const t = useTranslations("billing");
  const format = useFormatters();
  const planText = usePlanText();
  const features = getPlanFeatures(plan, planText);

  return (
    <div className="border-border/60 bg-muted/20 flex flex-col rounded-xl border p-6">
      <div className="flex items-start justify-between">
        <span className="text-foreground text-lg font-medium">
          {t("changePlan.checkout.selectedPlan")}
        </span>
        <Button variant="link" onClick={onChange} className="text-primary h-auto p-0 text-sm">
          {t("changePlan.checkout.change")}
        </Button>
      </div>

      <h3 className="mt-4 text-2xl font-bold tracking-wide uppercase">{plan.title}</h3>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold">${format.number(priceUsd)}</span>
        <span className="text-muted-foreground text-sm">{t(`pricing.suffix.${period}`)}</span>
      </div>

      <ul className="mt-5 space-y-2 text-sm">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check className="text-foreground mt-0.5 h-4 w-4 shrink-0" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

interface PaymentPanelProps {
  priceUsd: number;
  period: BillingPeriod;
  saveCard: boolean;
  autoRenew: boolean;
  isProcessing: boolean;
  onSaveCardChange: (value: boolean) => void;
  onAutoRenewChange: (value: boolean) => void;
  onProceed: () => void;
}

const PaymentPanel = ({
  priceUsd,
  period,
  saveCard,
  autoRenew,
  isProcessing,
  onSaveCardChange,
  onAutoRenewChange,
  onProceed,
}: PaymentPanelProps) => {
  const t = useTranslations("billing.changePlan.checkout");
  const format = useFormatters();
  const autoRenewDescription = t("autoRenewDescription", {
    price: `$${format.number(priceUsd)}`,
    period,
  });

  return (
    <div className="border-border/60 bg-muted/20 flex flex-col rounded-xl border p-6">
      <div className="flex items-center justify-between">
        <span className="text-foreground text-lg font-medium">{t("payment")}</span>
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <ShieldCheck className="h-3.5 w-3.5" />
          {t("securePayment")}
        </span>
      </div>

      <div className="bg-primary/10 mt-4 flex items-start gap-3 rounded-lg p-3">
        <ShieldCheck className="text-primary mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="text-foreground text-sm font-medium">{t("providerTitle")}</p>
          <p className="text-muted-foreground mt-0.5 text-xs">{t("providerDescription")}</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <PaymentOption
          checked={saveCard}
          disabled={isProcessing}
          onChange={onSaveCardChange}
          title={t("saveCardTitle")}
          description={t("saveCardDescription")}
        />
        <PaymentOption
          checked={autoRenew}
          disabled={isProcessing || !saveCard}
          onChange={onAutoRenewChange}
          title={t("autoRenewTitle")}
          description={autoRenewDescription}
        />
      </div>

      <Separator className="my-5" />

      <TotalRow priceUsd={priceUsd} period={period} />

      <Button size="lg" className="mt-5 w-full gap-2" onClick={onProceed} disabled={isProcessing}>
        <ShieldCheck className="h-4 w-4" />
        {isProcessing ? t("redirecting") : t("payWithProvider")}
      </Button>

      <p className="text-muted-foreground mt-3 text-center text-xs">
        {t.rich("redirectNote", { br: () => <br /> })}
      </p>
    </div>
  );
};

interface PaymentOptionProps {
  checked: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
  title: string;
  description: string;
}

const PaymentOption = ({ checked, disabled, onChange, title, description }: PaymentOptionProps) => (
  <label className={cn("flex gap-3", disabled && "cursor-not-allowed opacity-60")}>
    <Checkbox
      checked={checked}
      disabled={disabled}
      onCheckedChange={(value) => onChange(value)}
      className="mt-0.5"
    />
    <div>
      <p className="text-foreground text-sm font-medium">{title}</p>
      <p className="text-muted-foreground mt-1 text-xs">{description}</p>
    </div>
  </label>
);

interface TotalRowProps {
  priceUsd: number;
  period: BillingPeriod;
}

const TotalRow = ({ priceUsd, period }: TotalRowProps) => {
  const t = useTranslations("billing.changePlan.checkout");
  const format = useFormatters();

  return (
    <div className="flex items-end justify-between">
      <div>
        <p className="text-foreground text-sm font-medium">{t("total")}</p>
        <p className="mt-1 text-2xl font-semibold">${format.number(priceUsd)}</p>
      </div>
      <div className="text-left">
        <p className="text-foreground text-sm">{t("recurringPayment")}</p>
        <p className="text-muted-foreground text-sm">{t(`frequency.${period}`)}</p>
      </div>
    </div>
  );
};
