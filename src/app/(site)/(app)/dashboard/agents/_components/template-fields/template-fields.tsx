"use client";

import { removeLine, setFieldValues, type TemplateDraft } from "../../_lib/template-draft";
import { addRow, getTemplateGroups } from "../../_lib/template-groups";
import { TemplateGroupFields } from "./template-group-fields";

interface TemplateFieldsProps {
  draft: TemplateDraft;
  showRequired: boolean;
  onChange: (draft: TemplateDraft) => void;
}

export const TemplateFields = ({ draft, showRequired, onChange }: TemplateFieldsProps) => (
  <div className="flex flex-col gap-6">
    {getTemplateGroups(draft).map((group) => (
      <TemplateGroupFields
        key={group.id}
        group={group}
        isInvalid={showRequired}
        onFieldsChange={(fieldIds, value) => onChange(setFieldValues(draft, fieldIds, value))}
        onAddRow={() => onChange(addRow(draft, group))}
        onRemoveRow={(lineId) => onChange(removeLine(draft, lineId))}
      />
    ))}
  </div>
);
