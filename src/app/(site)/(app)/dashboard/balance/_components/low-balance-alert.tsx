"use client";

import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { FilterSelect } from "@/components/dashboard";
import { useApiErrorToast, useFormatters } from "@/lib/hooks";
import { useUpdateBalanceAlert } from "@dashboard/hooks";
import type { AlertBelowUsd } from "@dashboard/types";

const ALERT_OFF: AlertBelowUsd = 0;
const ALERT_VALUES: readonly AlertBelowUsd[] = [0, 2, 5, 10];

const isAlertValue = (value: number): value is AlertBelowUsd =>
  (ALERT_VALUES as readonly number[]).includes(value);

interface LowBalanceAlertProps {
  current: number;
  options: number[];
}

export const LowBalanceAlert = ({ current, options }: LowBalanceAlertProps) => {
  const t = useTranslations("balance.lowBalance");
  const tStatus = useTranslations("common.status");
  const format = useFormatters();
  const showApiError = useApiErrorToast();
  const update = useUpdateBalanceAlert();
  const choices = options
    .filter(isAlertValue)
    .map((value) => ({ value, label: `$${format.number(value)}` }));

  const handleChange = (next: number): void => {
    if (!isAlertValue(next) || next === current) return;
    update.mutate(
      { alert_below_usd: next },
      {
        onSuccess: () => toast.success(t("saved")),
        onError: (error) => showApiError(error, "billing"),
      }
    );
  };

  return (
    <div className="border-border mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
      <span className="text-muted-foreground flex items-center gap-2">
        <Bell className="size-4" aria-hidden="true" />
        {t("label")}
      </span>
      <FilterSelect
        label={t("selectLabel")}
        allLabel={tStatus("disabled")}
        value={current === ALERT_OFF ? 0 : current}
        options={choices}
        onChange={handleChange}
      />
    </div>
  );
};
