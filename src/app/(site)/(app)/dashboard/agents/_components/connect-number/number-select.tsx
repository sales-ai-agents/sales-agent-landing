"use client";

import { useTranslations } from "next-intl";

import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import type { AgentNumber } from "@dashboard/types";

interface NumberSelectProps {
  id: string;
  numbers: AgentNumber[];
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
}

const findPhone = (numbers: AgentNumber[], value: string | null): string | undefined =>
  numbers.find((number) => String(number.id) === value)?.phone;

export const NumberSelect = ({ id, numbers, value, onValueChange, label }: NumberSelectProps) => {
  const t = useTranslations("connectNumber");
  const handleValueChange = (next: string | null): void => onValueChange(next ?? "");

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label ?? t("yourNumber")}</Label>
      <Select value={value} onValueChange={handleValueChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue>
            {(selected) => findPhone(numbers, selected) ?? t("numberSelect.placeholder")}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {numbers.map((number) => (
            <SelectItem key={number.id} value={String(number.id)}>
              {number.phone}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
