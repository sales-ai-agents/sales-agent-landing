import type { Locale } from "@/lib/i18n/config";

import type {
  LegalContacts,
  LegalInline,
  LegalList,
  LegalParagraph,
  LegalSection,
  LegalTable,
  LegalTranslationLocale,
} from "./types";

export const paragraph = (...content: LegalInline[]): LegalParagraph => ({
  type: "paragraph",
  content,
});

export const list = (items: readonly (readonly LegalInline[])[], ordered = false): LegalList => ({
  type: "list",
  ordered,
  items,
});

export const contacts = (rows: readonly { label: string; value: string }[]): LegalContacts => ({
  type: "contacts",
  rows,
});

export const section = (
  heading: string | undefined,
  ...blocks: LegalSection["blocks"]
): LegalSection => ({ heading, blocks });

export const table = (
  head: readonly string[],
  rows: readonly (readonly string[])[]
): LegalTable => ({
  type: "table",
  head,
  rows,
});

const UPDATED_LABEL: Readonly<Record<Locale, string>> = {
  uk: "Дата останнього оновлення",
  ru: "Дата последнего обновления",
  en: "Last updated",
};

export const updatedOn = (locale: Locale, date: string): string =>
  `${UPDATED_LABEL[locale]}: ${date}`;

export const UPDATED_NOTE: Readonly<Record<Locale, string>> = {
  uk: updatedOn("uk", "у процесі публікації"),
  ru: updatedOn("ru", "в процессе публикации"),
  en: updatedOn("en", "in progress"),
};

const TRANSLATION_NOTICE: Readonly<Record<LegalTranslationLocale, string>> = {
  ru: "В случае расхождений между настоящей русской версией и украинской версией преимущественную силу имеет украинская версия.",
  en: "If this English version differs from the Ukrainian version, the Ukrainian version prevails.",
};

export const translationIntro = (
  locale: LegalTranslationLocale,
  ...content: LegalInline[]
): readonly LegalInline[] => {
  const notice = TRANSLATION_NOTICE[locale];
  return content.length === 0 ? [notice] : [...content, ` ${notice}`];
};
