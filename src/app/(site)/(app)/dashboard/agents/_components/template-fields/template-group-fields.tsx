"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui";
import { getFillSuggestion, type TemplateGroup } from "../../_lib/template-groups";
import { TemplateRowFields } from "./template-row-fields";

interface TemplateGroupFieldsProps {
  group: TemplateGroup;
  isInvalid: boolean;
  onFieldsChange: (fieldIds: readonly string[], value: string) => void;
  onAddRow: () => void;
  onRemoveRow: (lineId: string) => void;
}

export const TemplateGroupFields = ({
  group,
  isInvalid,
  onFieldsChange,
  onAddRow,
  onRemoveRow,
}: TemplateGroupFieldsProps) => {
  const t = useTranslations("templateFields");
  const { title, rows, canAddRow } = group;
  const suggestion = getFillSuggestion(group);
  const isList = Boolean(title) && rows.every(({ label, isOptional }) => !label && isOptional);

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      {title && <legend className="mb-3 text-base font-semibold">{title}</legend>}
      {rows.map((row) => (
        <TemplateRowFields
          key={`${row.lineId}-${row.fields[0].id}`}
          row={row}
          isInvalid={isInvalid && !row.isOptional}
          onFieldChange={(fieldId, value) => onFieldsChange([fieldId], value)}
          onRemove={isList && rows.length > 1 ? () => onRemoveRow(row.lineId) : undefined}
        />
      ))}
      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {canAddRow && (
          <Button type="button" variant="secondary" size="sm" onClick={onAddRow}>
            <Plus aria-hidden="true" />
            {t("addRow")}
          </Button>
        )}
        {suggestion && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onFieldsChange(suggestion.fieldIds, suggestion.value)}
          >
            {t("fillRest", {
              value: `${suggestion.value} ${suggestion.unit}`.trim(),
              count: suggestion.fieldIds.length,
            })}
          </Button>
        )}
      </div>
    </fieldset>
  );
};
