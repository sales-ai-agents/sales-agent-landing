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
import type { Translator } from "@/lib/i18n/types";

const NO_COLUMN_VALUE = "-1";

interface ColumnMappingProps {
  header: string[];
  phoneColumn: number;
  nameColumn: number;
  onPhoneColumnChange: (value: number) => void;
  onNameColumnChange: (value: number) => void;
}

const buildColumnLabel = (
  title: string,
  index: number,
  t: Translator<"contactImport.columnMapping">
): string => {
  const trimmed = title.trim();
  return trimmed.length > 0 ? trimmed : t("fallback", { number: index + 1 });
};

export const ColumnMapping = ({
  header,
  phoneColumn,
  nameColumn,
  onPhoneColumnChange,
  onNameColumnChange,
}: ColumnMappingProps) => {
  const t = useTranslations("contactImport.columnMapping");
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="phone-column">{t("phone")}</Label>
        <Select
          value={phoneColumn >= 0 ? String(phoneColumn) : undefined}
          onValueChange={(value) => value !== null && onPhoneColumnChange(Number(value))}
        >
          <SelectTrigger id="phone-column" className="w-full">
            <SelectValue placeholder={t("placeholder")} />
          </SelectTrigger>
          <SelectContent>
            {header.map((title, index) => (
              <SelectItem key={index} value={String(index)}>
                {buildColumnLabel(title, index, t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name-column">{t("name")}</Label>
        <Select
          value={String(nameColumn)}
          onValueChange={(value) => value !== null && onNameColumnChange(Number(value))}
        >
          <SelectTrigger id="name-column" className="w-full">
            <SelectValue placeholder={t("skip")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_COLUMN_VALUE}>{t("skip")}</SelectItem>
            {header.map((title, index) => (
              <SelectItem key={index} value={String(index)}>
                {buildColumnLabel(title, index, t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
