import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import type { BillingState } from "@dashboard/types";

interface PaymentStatusLabelProps {
  state: BillingState;
}

const STATE_STYLES: Record<BillingState, string> = {
  paid: "text-success",
  pending: "text-warning",
  failed: "text-destructive",
  refunded: "text-muted-foreground",
};

export const PaymentStatusLabel = ({ state }: PaymentStatusLabelProps) => {
  const t = useTranslations("billing.paymentStatus");

  return <span className={cn("text-xs font-medium", STATE_STYLES[state])}>{t(state)}</span>;
};
