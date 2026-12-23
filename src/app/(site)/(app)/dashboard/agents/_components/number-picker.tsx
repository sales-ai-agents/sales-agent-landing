"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

import { Checkbox } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { AgentNumber, NumberStatus } from "@dashboard/types";

interface NumberPickerProps {
  numbers: AgentNumber[];
  value: number;
  onChange: (value: number) => void;
  showCallerId?: boolean;
  primaryPhone?: string;
}

interface StatusBadge {
  label: string;
  className: string;
}

const STATUS_BADGE_CLASSES: Record<NumberStatus, string> = {
  ready: "bg-success/15 text-success",
  verification_required: "bg-muted text-muted-foreground",
  disabled: "bg-muted text-muted-foreground",
};

const PRIMARY_BADGE_CLASS = "bg-success/15 text-success";

const FALLBACK_STATUS: NumberStatus = "disabled";

const KNOWN_STATUSES: ReadonlySet<string> = new Set(Object.keys(STATUS_BADGE_CLASSES));

const resolveStatus = (status: string): NumberStatus =>
  KNOWN_STATUSES.has(status) ? (status as NumberStatus) : FALLBACK_STATUS;

export const NumberPicker = ({
  numbers,
  value,
  onChange,
  showCallerId,
  primaryPhone,
}: NumberPickerProps) => {
  const t = useTranslations("agentForm.numberPicker");

  const resolveBadge = (number: AgentNumber, isPrimary: boolean): StatusBadge => {
    if (isPrimary) return { label: t("primary"), className: PRIMARY_BADGE_CLASS };
    const status = resolveStatus(number.status);
    return { label: t(`status.${status}`), className: STATUS_BADGE_CLASSES[status] };
  };

  return (
    <div role="radiogroup" aria-label={t("label")} className="space-y-2.5">
      {numbers.map((number) => {
        const isSelected = value === number.id;
        const isPrimary = Boolean(showCallerId) && number.phone === primaryPhone;
        const badge = resolveBadge(number, isPrimary);

        return (
          <label
            key={number.id}
            className={cn(
              "border-input flex cursor-pointer items-center gap-4 rounded-xl border p-3 transition-colors",
              isSelected ? "border-primary bg-primary/5" : "hover:border-primary/50"
            )}
          >
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => checked && onChange(number.id)}
              aria-label={number.phone}
            />
            <Image src="/image/ua-flag.svg" alt="" width={24} height={16} aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-sm font-medium">{number.phone}</span>
              {showCallerId && (
                <p className="text-muted-foreground text-xs">
                  {number.caller_id ? t("callerId.own") : t("callerId.platform")}
                </p>
              )}
            </div>
            <span
              className={cn(
                "ml-auto rounded-md px-2.5 py-0.5 text-xs font-medium",
                badge.className
              )}
            >
              {badge.label}
            </span>
          </label>
        );
      })}
    </div>
  );
};
