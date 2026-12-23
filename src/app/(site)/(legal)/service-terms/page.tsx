import type { Metadata } from "next";

import { LegalDocumentView } from "@/components/legal/legal-document";
import { serviceTerms } from "@/content/legal";
import { type LegalPageProps, resolveLegalLocale } from "@/content/legal/locale";
import { buildLegalMetadata } from "@/content/legal/metadata";

export async function generateMetadata({ searchParams }: LegalPageProps): Promise<Metadata> {
  return buildLegalMetadata(serviceTerms, await resolveLegalLocale(searchParams));
}

export default async function ServiceTermsPage({ searchParams }: LegalPageProps) {
  const locale = await resolveLegalLocale(searchParams);
  return <LegalDocumentView document={serviceTerms} locale={locale} />;
}
