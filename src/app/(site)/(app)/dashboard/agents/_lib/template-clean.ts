import {
  isEmptyField,
  isField,
  isOptionalLine,
  removeLine,
  type LinePart,
  type TemplateDraft,
  type TemplateField,
  type TemplateLine,
} from "./template-draft";

const DELIMITER = /\s*[,;—–]\s+/g;

const findLastDelimiter = (text: string): number =>
  [...text.matchAll(DELIMITER)].at(-1)?.index ?? -1;

const textAt = (parts: readonly LinePart[], index: number): string => {
  const part = parts[index];
  return typeof part === "string" ? part : "";
};

const joinText = (parts: readonly LinePart[]): LinePart[] =>
  parts.reduce<LinePart[]>((joined, part) => {
    const previous = joined.at(-1);
    if (isField(part) || typeof previous !== "string") return [...joined, part];
    return [...joined.slice(0, -1), previous + part];
  }, []);

/** Cuts the clause around an empty field: "Haircut — 500 UAH, [min] min" → "Haircut — 500 UAH". */
const cutClause = (parts: readonly LinePart[], fieldIndex: number): LinePart[] | null => {
  const before = textAt(parts, fieldIndex - 1);
  const cutFrom = findLastDelimiter(before);
  if (cutFrom < 0) return null;

  const after = textAt(parts, fieldIndex + 1);
  const resumeAt = after.search(DELIMITER);
  const tail = resumeAt < 0 ? [] : [after.slice(resumeAt), ...parts.slice(fieldIndex + 2)];

  return joinText([...parts.slice(0, fieldIndex - 1), before.slice(0, cutFrom), ...tail]);
};

const cutEmptyClauses = (line: TemplateLine): TemplateLine | null => {
  let parts: readonly LinePart[] | null = line.parts;

  while (parts) {
    const emptyIndex: number = parts.findIndex(isEmptyField);
    if (emptyIndex < 0) return { ...line, parts };
    parts = cutClause(parts, emptyIndex);
  }
  return null;
};

const cleanLine = (draft: TemplateDraft, line: TemplateLine): TemplateDraft => {
  if (!isOptionalLine(line) || !line.parts.some(isEmptyField)) return draft;
  const cleaned = cutEmptyClauses(line);
  if (!cleaned) return removeLine(draft, line.id);

  return { ...draft, lines: draft.lines.map((item) => (item.id === line.id ? cleaned : item)) };
};

/** The agent would read "[price]" aloud, so whatever is left empty is removed with its line. */
export const dropEmptyFields = (draft: TemplateDraft): TemplateDraft =>
  draft.lines.reduce(cleanLine, draft);

export const getRequiredFields = (draft: TemplateDraft): TemplateField[] =>
  draft.lines
    .filter((line) => !isOptionalLine(line))
    .flatMap(({ parts }) => parts.filter(isEmptyField));
