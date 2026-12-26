"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Label } from "@/components/ui";
import { cn } from "@/lib/utils";
import { getFieldInputId } from "../../_lib/template-draft";
import type { TemplateRow } from "../../_lib/template-groups";
import { TemplateFieldInput } from "./template-field-input";

const WIDE_ROW_FIELDS = 3;

interface TemplateRowFieldsProps {
  row: TemplateRow;
  isInvalid: boolean;
  onFieldChange: (fieldId: string, value: string) => void;
  onRemove?: () => void;
}

export const TemplateRowFields = ({
  row,
  isInvalid,
  onFieldChange,
  onRemove,
}: TemplateRowFieldsProps) => {
  const t = useTranslations("templateFields");
  const { fields, label, known, isOptional } = row;
  const isTable = !label && !known;
  const isWide = isTable && fields.length === WIDE_ROW_FIELDS;

  return (
    <div className="flex items-end gap-2">
      <div
        className={cn(
          "grid min-w-0 flex-1 gap-2",
          isTable && "sm:grid-cols-2",
          isWide && "grid-cols-2 sm:grid-cols-[2fr_1fr_1fr]",
          known && "sm:grid-cols-[2fr_1fr] sm:items-center"
        )}
      >
        {label && (
          <Label htmlFor={getFieldInputId(fields[0].id)}>
            {label}
            {!isOptional && (
              <span className="text-muted-foreground font-normal">{t("required")}</span>
            )}
          </Label>
        )}
        {known && <p className="text-sm">{known}</p>}
        {fields.map((field, index) => (
          <TemplateFieldInput
            key={field.id}
            field={field}
            isInvalid={isInvalid && !field.value.trim()}
            className={cn(isWide && index === 0 && "max-sm:col-span-2")}
            onChange={(value) => onFieldChange(field.id, value)}
          />
        ))}
      </div>
      {onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("removeRow")}
          className="text-muted-foreground mb-0.5 -ml-1"
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </div>
  );
};
