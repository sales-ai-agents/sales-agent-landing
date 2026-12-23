"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { buildCallTypes, getCallTypeDefinition } from "@/lib/call-config/defaults";
import type { CallTypeId } from "@/lib/call-config/schema";

interface CallTypeSelectProps {
  value: CallTypeId | null;
  onChange: (id: CallTypeId | null) => void;
}

const SELECT_ID = "call-type-select";
const NULL_VALUE = "__none__";

export const CallTypeSelect = ({ value, onChange }: CallTypeSelectProps) => {
  const t = useTranslations("callConfig");
  const callTypes = useMemo(() => buildCallTypes(t), [t]);
  const placeholder = t("typeSelect.placeholder");

  const renderCallTypeLabel = (selected: string | null): string => {
    if (selected === NULL_VALUE) return t("typeSelect.other");
    return selected ? getCallTypeDefinition(t, selected as CallTypeId).title : placeholder;
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor={SELECT_ID}>{t("typeSelect.label")}</Label>
      <Select
        value={value ?? NULL_VALUE}
        onValueChange={(next) => onChange(next === NULL_VALUE ? null : (next as CallTypeId))}
      >
        <SelectTrigger id={SELECT_ID} className="w-full sm:w-64">
          <SelectValue placeholder={placeholder}>{renderCallTypeLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {callTypes.map((callType) => (
            <SelectItem key={callType.id} value={callType.id}>
              {callType.title}
            </SelectItem>
          ))}
          <SelectItem value={NULL_VALUE}>{t("typeSelect.other")}</SelectItem>
        </SelectContent>
      </Select>
      {value && (
        <p className="text-muted-foreground text-xs">
          {getCallTypeDefinition(t, value).description}
        </p>
      )}
    </div>
  );
};
