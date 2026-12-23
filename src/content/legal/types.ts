import type { Locale } from "@/lib/i18n/config";

export interface LegalLink {
  readonly label: string;
  readonly href: string;
}

export type LegalInline = string | LegalLink;

export interface LegalParagraph {
  readonly type: "paragraph";
  readonly content: readonly LegalInline[];
}

export interface LegalList {
  readonly type: "list";
  readonly ordered?: boolean;
  readonly items: readonly (readonly LegalInline[])[];
}

export interface LegalContacts {
  readonly type: "contacts";
  readonly rows: readonly { readonly label: string; readonly value: string }[];
}

export interface LegalTable {
  readonly type: "table";
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

export type LegalBlock = LegalParagraph | LegalList | LegalContacts | LegalTable;

export interface LegalSection {
  readonly heading?: string;
  readonly blocks: readonly LegalBlock[];
}

export type LegalTranslationLocale = Exclude<Locale, "uk">;

export type LegalTranslation = Omit<LegalDocument, "slug" | "translations">;

export interface LegalDocument {
  readonly slug: string;
  readonly title: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly intro?: readonly LegalInline[];
  readonly updatedNote?: string;
  readonly sections: readonly LegalSection[];
  readonly translations?: Readonly<Partial<Record<Locale, LegalTranslation>>>;
}
