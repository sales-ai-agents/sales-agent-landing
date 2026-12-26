import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { useAgentTemplates } from "@dashboard/hooks";
import { dropEmptyFields, getRequiredFields } from "./template-clean";
import {
  composeTemplate,
  getFieldInputId,
  parseTemplate,
  type TemplateDraft,
  type TemplateField,
} from "./template-draft";
import { getFieldLabel } from "./template-groups";

export interface TemplateDraftControl {
  readonly draft: TemplateDraft;
  readonly missing: readonly TemplateField[];
  readonly cleanText: string;
  readonly change: (draft: TemplateDraft) => void;
}

type SetInstructionsError = (name: "instructions", error: { message: string }) => void;

/** The form keeps the text; the draft remembers which parts of it are fields and what is typed. */
export const useTemplateDraft = (
  text: string,
  onTextChange: (text: string) => void
): TemplateDraftControl => {
  const { data } = useAgentTemplates();
  const pattern = data?.placeholder_pattern;
  const [saved, setSaved] = useState<TemplateDraft>(() => parseTemplate(""));
  const savedText = useMemo(() => composeTemplate(saved), [saved]);
  const parsed = useMemo(() => parseTemplate(text, pattern), [text, pattern]);
  const draft = savedText === text ? saved : parsed;
  const missing = useMemo(() => getRequiredFields(draft), [draft]);
  const cleanText = useMemo(() => composeTemplate(dropEmptyFields(draft)), [draft]);

  const change = useCallback(
    (next: TemplateDraft): void => {
      setSaved(next);
      onTextChange(composeTemplate(next));
    },
    [onTextChange]
  );

  return { draft, missing, cleanText, change };
};

/** Names the empty required fields on the form and focuses the first one; `true` when none. */
export const useRequiredFieldsCheck = (
  missing: readonly TemplateField[],
  setError: SetInstructionsError
): (() => boolean) => {
  const t = useTranslations("templateFields");

  return useCallback(() => {
    if (missing.length === 0) return true;
    setError("instructions", {
      message: t("missing", { fields: missing.map(getFieldLabel).join(", ") }),
    });
    document.getElementById(getFieldInputId(missing[0].id))?.focus();
    return false;
  }, [missing, setError, t]);
};
