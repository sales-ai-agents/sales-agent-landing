import {
  findHeaderIndex,
  HEADER_LINE,
  insertEmptyCopy,
  isField,
  isListLine,
  isOptionalLine,
  leadingText,
  renderLine,
  withoutListMarker,
  type TemplateDraft,
  type TemplateField,
  type TemplateLine,
} from "./template-draft";

const LINE_LABEL = /^\s*(?:-\s*)?([^:.,;—–[\]]{2,40}):\s*$/;
const CLAUSE_LABEL = /(?:^|[.,;—–]\s*)([^.,;—–:]{3,60}):\s*$/;
const TRAILING_DELIMITER = /[\s,—–-]+$/;
const SHOUTED_LABEL = /^\p{Lu}[\p{Lu}\s']+(?=:)/u;
const EXAMPLE = /(?:наприклад|например|e\.g\.)\s*(.+)$/i;

export interface TemplateRow {
  readonly lineId: string;
  readonly label: string;
  readonly known: string;
  readonly fields: readonly TemplateField[];
  readonly isOptional: boolean;
}

export interface TemplateGroup {
  readonly id: string;
  readonly title: string;
  readonly rows: readonly TemplateRow[];
  readonly canAddRow: boolean;
}

export interface FillSuggestion {
  readonly value: string;
  readonly unit: string;
  readonly fieldIds: readonly string[];
}

const toSentenceCase = (text: string): string => {
  const trimmed = text.trim();
  const isShouting = trimmed === trimmed.toLocaleUpperCase("uk");
  const base = isShouting ? trimmed.toLocaleLowerCase("uk") : trimmed;
  return base.charAt(0).toLocaleUpperCase("uk") + base.slice(1);
};

const describeKnownPart = (line: TemplateLine): string =>
  withoutListMarker(leadingText(line)).replace(TRAILING_DELIMITER, "");

const resolveLabel = (line: TemplateLine): string => {
  const text = leadingText(line);
  const label = LINE_LABEL.exec(text)?.[1] ?? CLAUSE_LABEL.exec(text)?.[1];
  if (label) return toSentenceCase(label);
  const field = line.parts.find(isField);
  return field && !isListLine(line) ? toSentenceCase(field.hint) : "";
};

const toRow = (line: TemplateLine): TemplateRow => {
  const label = resolveLabel(line);

  return {
    lineId: line.id,
    label,
    known: isListLine(line) && !label ? describeKnownPart(line) : "",
    fields: line.parts.filter(isField),
    isOptional: isOptionalLine(line),
  };
};

const toSentenceRows = (line: TemplateLine): TemplateRow[] =>
  line.parts.filter(isField).map((field, index) => ({
    ...toRow(line),
    label: index === 0 ? resolveLabel(line) : toSentenceCase(field.hint),
    fields: [field],
  }));

const isBlankRow = (row: TemplateRow): boolean => !row.label && !row.known;

const toGroup = (header: TemplateLine | null, line: TemplateLine): TemplateGroup => {
  const rows = isListLine(line) ? [toRow(line)] : toSentenceRows(line);

  return {
    id: header?.id ?? line.id,
    title: header ? toSentenceCase(HEADER_LINE.exec(renderLine(header))?.[1] ?? "") : "",
    rows,
    canAddRow: Boolean(header) && rows.some(isBlankRow),
  };
};

const belongsTogether = (previous: TemplateGroup, next: TemplateGroup): boolean =>
  previous.id === next.id || (!previous.title && !next.title);

const mergeGroups = (previous: TemplateGroup, next: TemplateGroup): TemplateGroup => ({
  ...previous,
  rows: [...previous.rows, ...next.rows],
  canAddRow: previous.canAddRow || next.canAddRow,
});

export const getTemplateGroups = ({ lines }: TemplateDraft): TemplateGroup[] =>
  lines.reduce<TemplateGroup[]>((groups, line, index) => {
    if (!line.parts.some(isField)) return groups;
    const headerIndex = isListLine(line) ? findHeaderIndex(lines, index) : -1;
    const group = toGroup(headerIndex >= 0 ? lines[headerIndex] : null, line);
    const previous = groups.at(-1);

    return previous && belongsTogether(previous, group)
      ? [...groups.slice(0, -1), mergeGroups(previous, group)]
      : [...groups, group];
  }, []);

const findLine = (draft: TemplateDraft, lineId: string | undefined): TemplateLine | undefined =>
  draft.lines.find(({ id }) => id === lineId);

export const addRow = (draft: TemplateDraft, { rows }: TemplateGroup): TemplateDraft => {
  const sample = findLine(draft, rows.findLast(isBlankRow)?.lineId);
  const last = rows.at(-1);
  return sample && last ? insertEmptyCopy(draft, sample, last.lineId) : draft;
};

const findLastListLine = (draft: TemplateDraft, header: string): TemplateLine | undefined =>
  draft.lines.findLast((line, index) => {
    const headerIndex = isListLine(line) ? findHeaderIndex(draft.lines, index) : -1;
    return headerIndex >= 0 && renderLine(draft.lines[headerIndex]) === header;
  });

/** Templates repeat an empty row as a sample; in a form one is enough, "Add another" does the rest. */
export const mergeEmptyRows = (draft: TemplateDraft): TemplateDraft => ({
  ...draft,
  lines: draft.lines.filter(
    (line, index) =>
      !isListLine(line) ||
      !line.parts.some(isField) ||
      index === 0 ||
      renderLine(line) !== renderLine(draft.lines[index - 1])
  ),
});

/** The website fills every row of a list, so an empty one is added for what it does not mention. */
export const addSpareRows = (filled: TemplateDraft, template: TemplateDraft): TemplateDraft =>
  getTemplateGroups(template)
    .filter(({ canAddRow }) => canAddRow)
    .reduce((draft, group) => {
      const sample = findLine(template, group.rows.find(isBlankRow)?.lineId);
      const header = findLine(template, group.id);
      const last = header && findLastListLine(draft, renderLine(header));
      const hasSpare = getTemplateGroups(draft).some(
        ({ title, canAddRow }) => title === group.title && canAddRow
      );
      return sample && last && !hasSpare ? insertEmptyCopy(draft, sample, last.id) : draft;
    }, filled);

const isNamed = (row: TemplateRow): boolean =>
  !isBlankRow(row) || Boolean(row.fields[0]?.value.trim());

const getDetailFields = (row: TemplateRow): readonly TemplateField[] =>
  isBlankRow(row) ? row.fields.slice(1) : row.fields;

/** One typed "60 min" can be repeated for every other service that still has no duration. */
export const getFillSuggestion = ({ rows }: TemplateGroup): FillSuggestion | null => {
  const fields = rows.filter(isNamed).flatMap(getDetailFields);
  const filled = fields.findLast(
    ({ hint, value }) =>
      value.trim() !== "" && fields.some((other) => other.hint === hint && !other.value.trim())
  );
  if (!filled) return null;
  const empty = fields.filter(({ hint, value }) => hint === filled.hint && !value.trim());

  return { value: filled.value.trim(), unit: filled.unit, fieldIds: empty.map(({ id }) => id) };
};

export const getFieldLabel = ({ hint, unit }: TemplateField): string => {
  const text = EXAMPLE.exec(hint)?.[1] ?? toSentenceCase(hint);
  return unit ? `${text}, ${unit}` : text;
};

const isKnownFact = (line: string, templateLines: ReadonlySet<string>): boolean =>
  line !== "" && !templateLines.has(line) && !line.includes("[") && !HEADER_LINE.test(line);

export const getKnownFacts = (filled: string, template: string): string[] => {
  const templateLines = new Set(template.split("\n").map((line) => line.trim()));
  const lines = filled.split("\n").map((line) => line.trim());
  const detailsStart = lines.indexOf("") + 1;

  return lines
    .slice(detailsStart)
    .filter((line) => isKnownFact(line, templateLines))
    .map((line) => withoutListMarker(line).replace(SHOUTED_LABEL, toSentenceCase));
};
