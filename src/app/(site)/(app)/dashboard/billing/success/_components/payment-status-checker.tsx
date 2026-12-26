"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button, Card, CardContent } from "@/components/ui";
import { trackEvent } from "@/lib/analytics";
import { ApiError } from "@/lib/api-client";
import { useFormatters, useMe } from "@/lib/hooks";
import { usePaymentStatus } from "@dashboard/hooks";
import { resolvePaymentOutcome } from "@dashboard/payment-status";
import type { PaymentStatusResponse } from "@dashboard/types";

interface PaymentStatusCheckerProps {
  invoiceId: string;
  expectedAccountId?: number | null;
  onTerminalStatus?: () => void;
}

const BILLING_ROUTE = "/dashboard/billing";
const SIGN_IN_ROUTE = "/sign-in";
const TRACKED_PURCHASES_KEY = "c4u_tracked_purchases";
const TRACKED_PURCHASES_LIMIT = 20;

const readTrackedPurchases = (): string[] => {
  const stored: unknown = JSON.parse(window.localStorage.getItem(TRACKED_PURCHASES_KEY) ?? "[]");
  return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
};

/** The success page can be reopened, but `purchase` must be sent once per invoice. */
const claimPurchaseEvent = (invoiceId: string): boolean => {
  try {
    const tracked = readTrackedPurchases();
    if (tracked.includes(invoiceId)) return false;
    const next = [...tracked, invoiceId].slice(-TRACKED_PURCHASES_LIMIT);
    window.localStorage.setItem(TRACKED_PURCHASES_KEY, JSON.stringify(next));
    return true;
  } catch {
    return true;
  }
};

const StatusLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <Card className="border-border w-full max-w-md rounded-2xl">
      <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
        {children}
      </CardContent>
    </Card>
  </div>
);

const BackButton = ({ label }: { label?: string }) => {
  const t = useTranslations("billing.success");

  return (
    <Link href={BILLING_ROUTE}>
      <Button variant="outline" className="mt-2 gap-2">
        <ArrowLeft className="h-4 w-4" />
        {label ?? t("backToPlans")}
      </Button>
    </Link>
  );
};

const PaymentStatusChecker = ({
  invoiceId,
  expectedAccountId,
  onTerminalStatus,
}: PaymentStatusCheckerProps) => {
  const router = useRouter();
  const { data: account, isLoading: isAccountLoading } = useMe();
  const isAccountMismatch =
    expectedAccountId != null && account != null && account.id !== expectedAccountId;

  const { data, error, isError, hasTimedOut } = usePaymentStatus(
    isAccountMismatch ? null : invoiceId
  );

  const outcome = data ? resolvePaymentOutcome(data) : null;
  const isNotFound = error instanceof ApiError && error.status === 404;
  const isTerminal = outcome === "paid" || outcome === "failed" || outcome === "refunded";

  useEffect(() => {
    if (isAccountMismatch) return;
    if (isNotFound) {
      onTerminalStatus?.();
      router.replace(BILLING_ROUTE);
    } else if (isTerminal) {
      onTerminalStatus?.();
    }
  }, [isAccountMismatch, isNotFound, isTerminal, onTerminalStatus, router]);

  const paidPlan = outcome === "paid" ? data?.plan : undefined;
  const paidAmount = data?.amount_uah ?? 0;

  useEffect(() => {
    if (!paidPlan || !claimPurchaseEvent(invoiceId)) return;
    trackEvent("purchase", {
      transaction_id: invoiceId,
      plan: paidPlan,
      value: paidAmount,
      currency: "UAH",
    });
  }, [paidPlan, paidAmount, invoiceId]);

  if (isAccountLoading) return <ConfirmingState />;
  if (isAccountMismatch) return <AccountMismatchState />;
  if (isNotFound) return <RedirectingState />;
  if (outcome === "paid" && data) return <PaidState data={data} />;
  if (outcome === "failed") return <FailedState />;
  if (outcome === "refunded") return <RefundedState />;
  if (hasTimedOut) return <ProcessingState />;
  if (isError) return <ErrorState />;
  return <ConfirmingState />;
};

const ConfirmingState = () => {
  const t = useTranslations("billing.success.confirming");

  return (
    <StatusLayout>
      <Loader2 className="text-primary h-12 w-12 animate-spin" aria-hidden="true" />
      <h1 className="font-heading text-2xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
    </StatusLayout>
  );
};

const RedirectingState = () => {
  const t = useTranslations("billing.success");

  return (
    <StatusLayout>
      <Loader2 className="text-primary h-12 w-12 animate-spin" aria-hidden="true" />
      <p className="text-muted-foreground">{t("redirecting")}</p>
    </StatusLayout>
  );
};

const ProcessingState = () => {
  const t = useTranslations("billing.success.processing");

  return (
    <StatusLayout>
      <Clock className="text-primary h-12 w-12" aria-hidden="true" />
      <h1 className="font-heading text-2xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <BackButton />
    </StatusLayout>
  );
};

const ErrorState = () => {
  const t = useTranslations("billing.success.checkFailed");

  return (
    <StatusLayout>
      <XCircle className="text-destructive h-12 w-12" aria-hidden="true" />
      <h1 className="font-heading text-2xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <BackButton />
    </StatusLayout>
  );
};

const FailedState = () => {
  const t = useTranslations("billing.success.failed");
  const tActions = useTranslations("common.actions");

  return (
    <StatusLayout>
      <XCircle className="text-destructive h-12 w-12" aria-hidden="true" />
      <h1 className="font-heading text-2xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Link href={BILLING_ROUTE}>
        <Button className="mt-2 gap-2">
          <RefreshCw className="h-4 w-4" />
          {tActions("retry")}
        </Button>
      </Link>
    </StatusLayout>
  );
};

const AccountMismatchState = () => {
  const t = useTranslations("billing.success.accountMismatch");

  return (
    <StatusLayout>
      <XCircle className="text-warning h-12 w-12" aria-hidden="true" />
      <h1 className="font-heading text-2xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Link href={SIGN_IN_ROUTE}>
        <Button className="mt-2 gap-2">
          <ArrowLeft className="h-4 w-4" />
          {t("signIn")}
        </Button>
      </Link>
    </StatusLayout>
  );
};

const RefundedState = () => {
  const t = useTranslations("billing.success.refunded");

  return (
    <StatusLayout>
      <RotateCcw className="text-muted-foreground h-12 w-12" aria-hidden="true" />
      <h1 className="font-heading text-2xl">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Link href={BILLING_ROUTE}>
        <Button className="mt-2 gap-2">
          <RefreshCw className="h-4 w-4" />
          {t("toPlans")}
        </Button>
      </Link>
    </StatusLayout>
  );
};

const PaidState = ({ data }: { data: PaymentStatusResponse }) => {
  const t = useTranslations("billing");
  const tActions = useTranslations("common.actions");
  const format = useFormatters();

  return (
    <StatusLayout>
      <CheckCircle className="text-success h-12 w-12" aria-hidden="true" />
      <div className="space-y-1">
        <h1 className="font-heading text-2xl">{t("success.paid.title")}</h1>
        <p className="text-muted-foreground">{t("success.paid.description")}</p>
      </div>

      <div className="border-border mt-2 w-full rounded-xl border p-4 text-left">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-xs">{t("yourPlan")}</p>
            <p className="text-primary text-xl font-bold tracking-wide uppercase">
              {data.current_plan_title ?? data.current_plan}
            </p>
          </div>
          <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-medium">
            {t("planStatus.active")}
          </span>
        </div>

        {data.minutes > 0 && (
          <div className="border-border mt-3 flex items-center justify-between border-t pt-3 text-sm">
            <span className="text-muted-foreground">{t("success.paid.minutesLimit")}</span>
            <span className="font-medium">{format.minutes(data.minutes)}</span>
          </div>
        )}

        {data.expires_at && (
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("success.paid.validUntil")}</span>
            <span className="font-medium">{format.dateLong(data.expires_at)}</span>
          </div>
        )}

        {data.auto_charge && data.next_charge_at && (
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("success.paid.nextCharge")}</span>
            <span className="font-medium">{format.dateLong(data.next_charge_at)}</span>
          </div>
        )}
      </div>

      <BackButton label={tActions("done")} />
    </StatusLayout>
  );
};

export default PaymentStatusChecker;
