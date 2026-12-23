"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useApiErrorToast, useFormatters } from "@/lib/hooks";
import { cn, formatUaPhone } from "@/lib/utils";
import {
  useClaimNumber,
  useExtraNumberPrice,
  useNumberPool,
  useNumbersClaimMeta,
  useNumbersMeta,
} from "@dashboard/hooks";
import type { NumberKind } from "@dashboard/types";
import { CopyField } from "./copy-field";
import { InfoNote } from "./info-note";
import { SuccessMark } from "./flow-visuals";
import { Stepper } from "./stepper";

const CLAIM_KIND: NumberKind = "mobile";

interface BuyFlowProps {
  agentId?: number;
  onDone: (numberId: number) => void;
  onCancel: () => void;
}

const CancelRow = ({ onCancel }: { onCancel: () => void }) => {
  const tCommon = useTranslations("common");

  return (
    <div className="flex justify-start">
      <Button type="button" variant="outline" onClick={onCancel}>
        {tCommon("actions.cancel")}
      </Button>
    </div>
  );
};

export const BuyFlow = ({ agentId, onDone, onCancel }: BuyFlowProps) => {
  const t = useTranslations("connectNumber");
  const tCommon = useTranslations("common");
  const format = useFormatters();
  const showApiError = useApiErrorToast();
  const [step, setStep] = useState(0);
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [claimed, setClaimed] = useState<{ id: number; phone: string } | null>(null);

  const { data: pool, isLoading: isPoolLoading } = useNumberPool();
  const { data: allowance } = useNumbersMeta();
  const { data: claimMeta } = useNumbersClaimMeta();
  const extraPrice = useExtraNumberPrice();
  const claimNumber = useClaimNumber();

  const steps = [t("steps.selectNumber"), t("steps.done")];
  const phones = pool?.numbers_by_kind[CLAIM_KIND] ?? [];
  const phone = selectedPhone && phones.includes(selectedPhone) ? selectedPhone : phones[0];
  const isLimitReached = allowance?.can_add === false;
  const isPoolLimitReached = claimMeta?.can_claim === false;
  const isPoolEmpty = !isPoolLoading && phones.length === 0;

  const renderBalanceLink = (chunks: React.ReactNode) => (
    <Link href="/dashboard/balance" className="text-primary underline">
      {chunks}
    </Link>
  );

  const handleClaim = (): void => {
    if (!phone) return;
    claimNumber.mutate(
      { kind: CLAIM_KIND, phone, agent_id: agentId },
      {
        onSuccess: (data) => {
          setClaimed({ id: data.id, phone: data.phone });
          setStep(1);
        },
        onError: (error) => {
          if (error instanceof ApiError && error.code === "number_unavailable") {
            setSelectedPhone(null);
            toast.error(t("buy.numberTaken"));
            return;
          }
          showApiError(error, "number");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h2 className="text-lg font-bold">{t("buy.title")}</h2>
        <p className="text-muted-foreground text-sm">{t("buy.description")}</p>
      </header>

      <Stepper steps={steps} current={step} />

      {step === 0 && isLimitReached && (
        <div className="space-y-4">
          <InfoNote>{t("buy.limitReached")}</InfoNote>
          <CancelRow onCancel={onCancel} />
        </div>
      )}

      {step === 0 && !isLimitReached && isPoolLimitReached && claimMeta && (
        <div className="space-y-4">
          <InfoNote>
            {claimMeta.pool_limit > 0
              ? t("buy.poolLimit", { used: claimMeta.pool_used, limit: claimMeta.pool_limit })
              : t("buy.poolUnavailable")}
          </InfoNote>
          <CancelRow onCancel={onCancel} />
        </div>
      )}

      {step === 0 && !isLimitReached && !isPoolLimitReached && isPoolEmpty && (
        <div className="space-y-4">
          <InfoNote>{t("buy.poolEmpty")}</InfoNote>
          <CancelRow onCancel={onCancel} />
        </div>
      )}

      {step === 0 && !isLimitReached && !isPoolLimitReached && !isPoolEmpty && (
        <div className="space-y-4">
          <p className="text-sm font-medium">{t("buy.chooseNumber")}</p>
          <div className="space-y-2" role="radiogroup" aria-label={t("buy.availableNumbers")}>
            {phones.map((item) => (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={phone === item}
                onClick={() => setSelectedPhone(item)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-lg border p-4 text-left transition-colors",
                  phone === item
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40"
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border",
                    phone === item ? "border-primary" : "border-input-border"
                  )}
                >
                  {phone === item && <span className="bg-primary h-2 w-2 rounded-full" />}
                </span>
                <span className="text-sm font-medium">{formatUaPhone(item)}</span>
              </button>
            ))}
          </div>

          {claimMeta?.next_is_extra ? (
            <InfoNote>
              {extraPrice
                ? t.rich("buy.extraWithPrice", {
                    price: format.usd(extraPrice),
                    link: renderBalanceLink,
                  })
                : t.rich("buy.extraMonthly", { link: renderBalanceLink })}
            </InfoNote>
          ) : (
            <InfoNote>{t("buy.included")}</InfoNote>
          )}

          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onCancel}>
              {tCommon("actions.cancel")}
            </Button>
            <Button type="button" onClick={handleClaim} disabled={!phone || claimNumber.isPending}>
              {claimNumber.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("buy.submit")}
            </Button>
          </div>
        </div>
      )}

      {step === 1 && claimed && (
        <div className="space-y-4">
          <div className="text-center">
            <SuccessMark />
            <p className="mt-3 font-medium">{t("connectedTitle", { phone: claimed.phone })}</p>
            <p className="text-muted-foreground text-sm">{t("buy.readyStatus")}</p>
          </div>

          <CopyField label={t("yourNumber")} value={claimed.phone} />

          <div className="bg-success/15 flex items-center gap-2 rounded-lg p-3">
            <CheckCircle2 className="text-success h-4 w-4 shrink-0" />
            <p className="text-muted-foreground text-xs">{t("buy.readyNote")}</p>
          </div>

          <Button type="button" className="w-full" onClick={() => onDone(claimed.id)}>
            {tCommon("actions.done")}
          </Button>
        </div>
      )}
    </div>
  );
};
