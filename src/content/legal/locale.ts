import { LEGAL_PAGE_LIST } from "@/lib/constants";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/config";
import { LEGAL_LANGUAGE_PARAM, legalPath } from "@/lib/i18n/paths";

import type { LegalDocument } from "./types";

type SearchParamValue = string | string[] | undefined;

export interface LegalPageProps {
  readonly searchParams: Promise<Readonly<Record<string, SearchParamValue>>>;
}

const LEGAL_PAGE_HREFS: ReadonlySet<string> = new Set(LEGAL_PAGE_LIST.map((page) => page.href));

export const resolveLegalLocale = async (
  searchParams: LegalPageProps["searchParams"]
): Promise<Locale> => {
  const value = (await searchParams)[LEGAL_LANGUAGE_PARAM];
  const language = typeof value === "string" ? value : undefined;
  return isLocale(language) ? language : DEFAULT_LOCALE;
};

export const resolveLegalDocument = (document: LegalDocument, locale: Locale): LegalDocument => {
  const translation = document.translations?.[locale];
  if (!translation) return document;
  return { ...translation, slug: document.slug, translations: document.translations };
};

export const localizeLegalHref = (locale: Locale, href: string): string =>
  LEGAL_PAGE_HREFS.has(href) ? legalPath(locale, href) : href;
