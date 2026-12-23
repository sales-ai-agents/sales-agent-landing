import type { Metadata } from "next";

import { LOCALE_META, type Locale } from "@/lib/i18n/config";
import { buildOgImage, INDEXABLE_ROBOTS } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

import { resolveLegalDocument } from "./locale";
import type { LegalDocument } from "./types";

export const buildLegalMetadata = (document: LegalDocument, locale: Locale): Metadata => {
  const { metaTitle, metaDescription } = resolveLegalDocument(document, locale);
  const image = buildOgImage(SITE_NAME);
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: document.slug },
    robots: INDEXABLE_ROBOTS,
    openGraph: {
      type: "article",
      title: metaTitle,
      description: metaDescription,
      url: document.slug,
      siteName: SITE_NAME,
      locale: LOCALE_META[locale].ogLocale,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [image.url],
    },
  };
};
