"use client";

import { useTranslations } from "next-intl";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui";
import { DEFAULT_NUMBER_ID } from "@/lib/schemas";
import type { AgentNumber } from "@dashboard/types";

interface NumberSelectProps {
  id?: string;
  isInbound?: boolean;
  value: number;
  numbers: AgentNumber[];
  onChange: (value: number) => void;
}

export const NumberSelect = ({
  id,
  isInbound = false,
  value,
  numbers,
  onChange,
}: NumberSelectProps) => {
  const t = useTranslations("agentForm.numberSelect");
  const defaultNumberLabel = t(isInbound ? "notConnected" : "default");

  const renderLabel = (selected: string | null): string =>
    numbers.find((number) => String(number.id) === selected)?.phone ?? defaultNumberLabel;

  return (
    <Select value={String(value)} onValueChange={(next) => onChange(Number(next))}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={t("placeholder")}>{renderLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={String(DEFAULT_NUMBER_ID)}>{defaultNumberLabel}</SelectItem>
        {numbers.map((number) => (
          <SelectItem key={number.id} value={String(number.id)}>
            {number.phone}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
