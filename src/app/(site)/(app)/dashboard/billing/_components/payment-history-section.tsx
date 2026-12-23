"use client";

import { useState } from "react";
import { AlertTriangle, History, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import type { Formatters } from "@/lib/i18n/formatters";
import type { Translator } from "@/lib/i18n/types";
import type { PaymentHistoryItem } from "@dashboard/types";

import { PaymentStatusLabel } from "./payment-status-label";

const INITIAL_PAYMENT_COUNT = 3;

interface PaymentHistorySectionProps {
  payments?: PaymentHistoryItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export const PaymentHistorySection = ({
  payments = [],
  isLoading,
  isError,
  onRetry,
}: PaymentHistorySectionProps) => {
  const t = useTranslations("billing");
  const tFields = useTranslations("common.fields");
  const [showAll, setShowAll] = useState(false);
  const visiblePayments = showAll ? payments : payments.slice(0, INITIAL_PAYMENT_COUNT);

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <CardHeader className="border-b">
        <CardTitle>{t("history.title")}</CardTitle>
      </CardHeader>

      {isLoading ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 py-8">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          <p className="text-sm">{t("history.loading")}</p>
        </div>
      ) : isError ? (
        <div className="border-destructive/30 bg-destructive/5 m-6 flex flex-col items-center justify-center gap-3 rounded-2xl border p-6 text-center">
          <AlertTriangle className="text-destructive h-8 w-8" aria-hidden="true" />
          <div>
            <p className="text-destructive text-sm font-medium">{t("history.loadError")}</p>
            <p className="text-muted-foreground mt-1 text-xs">{t("history.retryHint")}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t("retry")}
          </Button>
        </div>
      ) : payments.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8">
          <History className="text-muted-foreground h-10 w-10" aria-hidden="true" />
          <p className="text-sm font-semibold">{t("history.emptyTitle")}</p>
          <p className="text-muted-foreground text-xs">{t("history.emptyDescription")}</p>
        </div>
      ) : (
        <>
          <div className="divide-border divide-y px-6 sm:hidden">
            {visiblePayments.map((payment) => (
              <PaymentCard key={payment.id} payment={payment} />
            ))}
          </div>

          <div className="hidden sm:block">
            <Table>
              <TableHeader>
                <TableRow>
                  {[
                    t("history.columns.date"),
                    t("history.columns.description"),
                    t("history.columns.amount"),
                    tFields("status"),
                    t("history.columns.invoice"),
                  ].map((heading) => (
                    <TableHead key={heading} className="px-3 whitespace-nowrap">
                      {heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visiblePayments.map((payment) => (
                  <PaymentRow key={payment.id} payment={payment} />
                ))}
              </TableBody>
            </Table>
          </div>

          {payments.length > INITIAL_PAYMENT_COUNT && (
            <div className="border-t py-3 text-center">
              <Button variant="link" size="sm" onClick={() => setShowAll((visible) => !visible)}>
                {showAll ? t("history.showLess") : t("history.showMore")}
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  );
};

interface PaymentRowProps {
  payment: PaymentHistoryItem;
}

const getPaymentDate = (payment: PaymentHistoryItem): string =>
  payment.paid_at ?? payment.created_at;

const formatPaymentDescription = (
  payment: PaymentHistoryItem,
  t: Translator<"billing.history">,
  format: Formatters
): string =>
  t("paymentDescription", {
    plan: payment.plan.toUpperCase(),
    period: format.monthYear(getPaymentDate(payment)),
  });

const PaymentAmount = ({ payment }: { payment: PaymentHistoryItem }) => {
  const t = useTranslations("billing");
  const format = useFormatters();
  const displayUsd = payment.price_usd != null ? `$${format.number(payment.price_usd)}` : null;
  const displayUah = t("amountUah", { amount: format.number(payment.amount_uah) });

  return (
    <div className="flex flex-col">
      <span>{displayUsd ?? displayUah}</span>
      {displayUsd && (
        <span className="text-muted-foreground text-xs font-normal">{displayUah}</span>
      )}
    </div>
  );
};

const PaymentRow = ({ payment }: PaymentRowProps) => {
  const t = useTranslations("billing.history");
  const format = useFormatters();

  return (
    <TableRow>
      <TableCell className="px-3 py-2.5 whitespace-nowrap">
        {format.dateShort(getPaymentDate(payment))}
      </TableCell>
      <TableCell className="px-3 py-2.5">{formatPaymentDescription(payment, t, format)}</TableCell>
      <TableCell className="px-3 py-2.5 font-medium">
        <PaymentAmount payment={payment} />
      </TableCell>
      <TableCell className="px-3 py-2.5">
        <PaymentStatusLabel state={payment.state} />
      </TableCell>
      <TableCell className="text-muted-foreground px-3 py-2.5 font-mono text-xs">
        {payment.invoice_id}
      </TableCell>
    </TableRow>
  );
};

const PaymentCard = ({ payment }: PaymentRowProps) => {
  const t = useTranslations("billing.history");
  const format = useFormatters();

  return (
    <div className="flex flex-col gap-2 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {formatPaymentDescription(payment, t, format)}
          </p>
          <p className="text-muted-foreground text-xs">
            {format.dateShort(getPaymentDate(payment))}
          </p>
        </div>
        <PaymentStatusLabel state={payment.state} />
      </div>
      <div className="flex items-end justify-between gap-3 text-sm font-medium">
        <PaymentAmount payment={payment} />
        <span className="text-muted-foreground font-mono text-xs font-normal">
          {payment.invoice_id}
        </span>
      </div>
    </div>
  );
};
