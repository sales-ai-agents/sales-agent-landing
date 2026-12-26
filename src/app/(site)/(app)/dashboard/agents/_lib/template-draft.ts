const FALLBACK_PATTERN = "\\[[^\\[\\]\\n]{1,80}\\]";
const LIST_MARKER = /^\s*-\s*/;
const LABELLED_LINE = /^\s*[^:.,;—–[\]]{2,40}:/;
const UNIT = /^\s([^\s\d.,;:—–\-[\]]{1,5})(?=[\s.,;:]|$)/;
const FORBIDDEN_IN_VALUE = /[[\]\n]/g;

export const HEADER_LINE = /^\s*([^:[\]]{2,60}):\s*$/;

export interface TemplateField {
  readonly id: string;
  readonly hint: string;
  readonly unit: string;
  readonly value: string;
}

export type LinePart = string | TemplateField;

export interface TemplateLine {
  readonly id: string;
  readonly parts: readonly LinePart[];
}

export interface TemplateDraft {
  readonly lines: readonly TemplateLine[];
  readonly nextId: number;
}

export const isField = (part: LinePart): part is TemplateField => typeof part !== "string";

export const getFieldInputId = (fieldId: string): string => `template-field-${fieldId}`;

export const isEmptyField = (part: LinePart): part is TemplateField =>
  isField(part) && !part.value.trim();

export const leadingText = ({ parts: [first] }: TemplateLine): string =>
  typeof first === "string" ? first : "";

export const withoutListMarker = (text: string): string => text.replace(LIST_MARKER, "");

export const isListLine = (line: TemplateLine): boolean => LIST_MARKER.test(leadingText(line));

export const isOptionalLine = (line: TemplateLine): boolean =>
  isListLine(line) || LABELLED_LINE.test(leadingText(line));

const renderPart = (part: LinePart): string =>
  isField(part) ? part.value.trim() || `[${part.hint}]` : part;

export const renderLine = ({ parts }: TemplateLine): string => parts.map(renderPart).join("");

const buildMatcher = (pattern: string | undefined): RegExp => {
  try {
    return new RegExp(pattern || FALLBACK_PATTERN, "g");
  } catch {
    return new RegExp(FALLBACK_PATTERN, "g");
  }
};

const parseLine = (text: string, matcher: RegExp, lineId: string): TemplateLine => {
  const parts: LinePart[] = [];
  let cursor = 0;

  for (const match of text.matchAll(matcher)) {
    if (match.index > cursor) parts.push(text.slice(cursor, match.index));
    cursor = match.index + match[0].length;
    parts.push({
      id: `${lineId}-${parts.length}`,
      hint: match[0].slice(1, -1),
      unit: UNIT.exec(text.slice(cursor))?.[1] ?? "",
      value: "",
    });
  }
  if (cursor < text.length || parts.length === 0) parts.push(text.slice(cursor));

  return { id: lineId, parts };
};

export const parseTemplate = (text: string, pattern?: string): TemplateDraft => {
  const matcher = buildMatcher(pattern);
  const lines = text.split("\n").map((line, index) => parseLine(line, matcher, `line-${index}`));
  return { lines, nextId: lines.length };
};

export const composeTemplate = ({ lines }: TemplateDraft): string =>
  lines.map(renderLine).join("\n");

export const setFieldValues = (
  draft: TemplateDraft,
  fieldIds: readonly string[],
  rawValue: string
): TemplateDraft => {
  const ids = new Set(fieldIds);
  const value = rawValue.replace(FORBIDDEN_IN_VALUE, "");
  const fill = (part: LinePart): LinePart =>
    isField(part) && ids.has(part.id) ? { ...part, value } : part;

  return {
    ...draft,
    lines: draft.lines.map((line) => ({ ...line, parts: line.parts.map(fill) })),
  };
};

export const findHeaderIndex = (lines: readonly TemplateLine[], lineIndex: number): number => {
  for (let index = lineIndex - 1; index >= 0; index -= 1) {
    if (isListLine(lines[index])) continue;
    return HEADER_LINE.test(renderLine(lines[index])) ? index : -1;
  }
  return -1;
};

const isLastInBlock = (lines: readonly TemplateLine[], headerIndex: number): boolean =>
  headerIndex >= 0 && !(lines[headerIndex + 2] && isListLine(lines[headerIndex + 2]));

const isBlankLine = (line: TemplateLine | undefined): boolean =>
  line !== undefined && renderLine(line).trim() === "";

const collapseBlankLines = (lines: readonly TemplateLine[]): TemplateLine[] =>
  lines.filter((line, index) => !(isBlankLine(line) && isBlankLine(lines[index - 1])));

export const removeLine = (draft: TemplateDraft, lineId: string): TemplateDraft => {
  const index = draft.lines.findIndex(({ id }) => id === lineId);
  if (index < 0) return draft;
  const headerIndex = isListLine(draft.lines[index]) ? findHeaderIndex(draft.lines, index) : -1;
  const dropsHeader = isLastInBlock(draft.lines, headerIndex);
  const rest = draft.lines.filter(
    (_line, position) => position !== index && !(dropsHeader && position === headerIndex)
  );

  return { ...draft, lines: collapseBlankLines(rest) };
};

const cloneEmpty = (line: TemplateLine, lineId: string): TemplateLine => ({
  id: lineId,
  parts: line.parts.map((part, index) =>
    isField(part) ? { ...part, id: `${lineId}-${index}`, value: "" } : part
  ),
});

export const insertEmptyCopy = (
  draft: TemplateDraft,
  sample: TemplateLine,
  previousId: string
): TemplateDraft => {
  const position = draft.lines.findIndex(({ id }) => id === previousId) + 1;
  if (position === 0) return draft;
  const copy = cloneEmpty(sample, `line-${draft.nextId}`);

  return {
    lines: [...draft.lines.slice(0, position), copy, ...draft.lines.slice(position)],
    nextId: draft.nextId + 1,
  };
};
