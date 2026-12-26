import { useMe } from "@/lib/hooks";
import { INSTRUCTIONS_MAX_LENGTH } from "@/lib/schemas";
import { useAgentTemplates, useVoices } from "@dashboard/hooks";
import type { AgentTemplate, FillFromSiteResponse, Voice } from "@dashboard/types";
import { dropEmptyFields, getRequiredFields } from "../../_lib/template-clean";
import {
  composeTemplate,
  isField,
  parseTemplate,
  type TemplateDraft,
  type TemplateField,
} from "../../_lib/template-draft";
import { addSpareRows, getKnownFacts, mergeEmptyRows } from "../../_lib/template-groups";
import { EMPTY_QUICK_START, useQuickStartStore, type QuickStartData } from "./quick-start-store";

export interface QuickStartControl {
  readonly isLoading: boolean;
  readonly error: Error | null;
  readonly retry: () => void;
  readonly templates: AgentTemplate[];
  readonly template: AgentTemplate | undefined;
  readonly voices: Voice[];
  readonly voice: Voice | undefined;
  readonly data: QuickStartData;
  readonly company: string;
  readonly instructions: string;
  readonly instructionsMax: number;
  readonly reportFields: string;
  readonly missing: readonly TemplateField[];
  readonly hasEdits: boolean;
  readonly update: (patch: Partial<QuickStartData>) => void;
  readonly selectTemplate: (template: AgentTemplate) => void;
  readonly startManually: () => void;
  readonly applySite: (result: FillFromSiteResponse) => void;
  readonly changeText: (text: string) => void;
}

const getTypedCompany = (draft: TemplateDraft | null): string =>
  draft?.lines[0]?.parts.find(isField)?.value.trim() ?? "";

const RESET_DRAFT: Partial<QuickStartData> = {
  draft: null,
  facts: [],
  company: "",
  reportFields: "",
};

export const useQuickStart = (): QuickStartControl => {
  const { data: account } = useMe();
  const { data: templateData, error, refetch } = useAgentTemplates();
  const { data: voices = [] } = useVoices();
  const ownerId = useQuickStartStore((state) => state.ownerId);
  const saved = useQuickStartStore((state) => state.data);
  const updateStore = useQuickStartStore((state) => state.update);

  const accountId = account?.id;
  const data = accountId !== undefined && ownerId === accountId ? saved : EMPTY_QUICK_START;
  const templates = templateData?.templates ?? [];
  const template = templates.find(({ id }) => id === data.templateId) ?? templates[0];
  const pattern = templateData?.placeholder_pattern;
  const buildBlankDraft = (source: AgentTemplate): TemplateDraft =>
    mergeEmptyRows(parseTemplate(source.instructions, pattern));

  const update = (patch: Partial<QuickStartData>): void => {
    if (accountId !== undefined) updateStore(accountId, patch);
  };

  const applySite = (result: FillFromSiteResponse): void => {
    const source = templates.find(({ id }) => id === result.template_id) ?? template;
    if (!source) return;
    const filled = parseTemplate(result.instructions, pattern);
    update({
      templateId: source.id,
      company: result.company,
      reportFields: result.report_fields,
      facts: getKnownFacts(result.instructions, source.instructions),
      draft: mergeEmptyRows(addSpareRows(filled, parseTemplate(source.instructions, pattern))),
    });
  };

  return {
    isLoading: !templateData || accountId === undefined,
    error,
    retry: () => void refetch(),
    templates,
    template,
    voices,
    voice: voices.find(({ key }) => key === data.voice) ?? voices[0],
    data,
    company: getTypedCompany(data.draft) || data.company,
    instructions: data.draft ? composeTemplate(dropEmptyFields(data.draft)) : "",
    instructionsMax: templateData?.instructions_max ?? INSTRUCTIONS_MAX_LENGTH,
    reportFields: data.reportFields || template?.report_fields || "",
    missing: data.draft ? getRequiredFields(data.draft) : [],
    hasEdits: Boolean(
      data.draft &&
      template &&
      composeTemplate(data.draft) !== composeTemplate(buildBlankDraft(template))
    ),
    update,
    selectTemplate: ({ id }) => update({ templateId: id, ...RESET_DRAFT }),
    startManually: () => template && update({ ...RESET_DRAFT, draft: buildBlankDraft(template) }),
    applySite,
    changeText: (text) => update({ draft: parseTemplate(text, pattern) }),
  };
};
