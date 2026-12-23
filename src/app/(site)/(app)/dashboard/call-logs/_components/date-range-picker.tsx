"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import type { DateRange } from "react-day-picker";

import { Clock, X } from "lucide-react";
import {
  Button,
  buttonVariants,
  Calendar,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui";
import { DATE_FNS_LOCALES } from "@/lib/i18n/formatters";
import { cn } from "@/lib/utils";

interface DateRangePickerProps {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
}

const DISPLAY_FORMAT = "P";

export const DateRangePicker = ({ value, onChange }: DateRangePickerProps) => {
  const t = useTranslations("callLogs.dateRangePicker");
  const locale = useLocale();
  const dateFnsLocale = DATE_FNS_LOCALES[locale];
  const [draft, setDraft] = useState<DateRange | undefined>(value);
  const displayRange = draft ?? value;
  const hasSelection = Boolean(displayRange?.from);
  const formatDate = (date: Date): string =>
    format(date, DISPLAY_FORMAT, { locale: dateFnsLocale });
  const label = displayRange?.from
    ? displayRange.to
      ? `${formatDate(displayRange.from)} - ${formatDate(displayRange.to)}`
      : formatDate(displayRange.from)
    : t("placeholder");

  const handleSelect = (range: DateRange | undefined) => {
    setDraft(range);
    if (range?.from && range?.to) onChange(range);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) setDraft(value);
  };

  const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setDraft(undefined);
    onChange(undefined);
  };

  return (
    <div className="flex items-center gap-1.5">
      <Popover onOpenChange={handleOpenChange}>
        <PopoverTrigger
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-11 w-full justify-between rounded-xl px-4 font-normal",
            !hasSelection && "text-muted-foreground"
          )}
        >
          <div className="flex items-center gap-2">
            <Clock aria-hidden="true" />
            {label}
          </div>
          {hasSelection && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleClear}
              aria-label={t("clear")}
              className="z-100"
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto">
          <Calendar
            mode="range"
            resetOnSelect
            defaultMonth={displayRange?.from}
            selected={draft}
            onSelect={handleSelect}
            numberOfMonths={2}
            locale={dateFnsLocale}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};
