"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Card, CardContent } from "@/components/ui";
import { clearPendingBillingPayment, getPendingBillingPayment } from "@/lib/billing-checkout";
import PaymentStatusChecker from "./_components/payment-status-checker";

const MissingInvoice = () => {
  const t = useTranslations("billing.success");
  const tStatus = useTranslations("common.status");

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="border-border w-full max-w-md rounded-2xl">
        <CardContent className="flex flex-col items-center gap-4 pt-8 text-center">
          <XCircle className="text-destructive h-12 w-12" aria-hidden="true" />
          <h1 className="font-heading text-2xl">{tStatus("error")}</h1>
          <p className="text-muted-foreground">{t("missingInvoice")}</p>
          <Link href="/dashboard/billing">
            <Button variant="outline" className="mt-2 gap-2">
              <ArrowLeft className="h-4 w-4" />
              {t("backToPlans")}
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

const BillingSuccessContent = () => {
  const searchParams = useSearchParams();
  const invoiceIdFromUrl = searchParams.get("invoice_id");

  const [pendingPayment] = useState(() => getPendingBillingPayment());
  const invoiceId = invoiceIdFromUrl ?? pendingPayment?.invoiceId ?? null;

  if (!invoiceId) return <MissingInvoice />;

  return (
    <PaymentStatusChecker
      invoiceId={invoiceId}
      expectedAccountId={pendingPayment?.accountId ?? null}
      onTerminalStatus={clearPendingBillingPayment}
    />
  );
};

const BillingSuccessPage = () => {
  const t = useTranslations("billing.success");

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="text-primary h-12 w-12 animate-spin" aria-label={t("loading")} />
        </div>
      }
    >
      <BillingSuccessContent />
    </Suspense>
  );
};

export default BillingSuccessPage;
