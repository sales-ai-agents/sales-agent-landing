"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";

import { LEGAL_PAGES } from "@/lib/constants";
import { legalPath } from "@/lib/i18n/paths";

interface LegalLinkProps {
  href: string;
  children: ReactNode;
}

const LegalLink = ({ href, children }: LegalLinkProps) => {
  const locale = useLocale();
  return (
    <Link href={legalPath(locale, href)} className="text-primary hover:underline">
      {children}
    </Link>
  );
};

export const LEGAL_LINK_TAGS = {
  offer: (chunks: ReactNode) => <LegalLink href={LEGAL_PAGES.offer.href}>{chunks}</LegalLink>,
  serviceTerms: (chunks: ReactNode) => (
    <LegalLink href={LEGAL_PAGES.serviceTerms.href}>{chunks}</LegalLink>
  ),
  privacyPolicy: (chunks: ReactNode) => (
    <LegalLink href={LEGAL_PAGES.privacyPolicy.href}>{chunks}</LegalLink>
  ),
  cookiePolicy: (chunks: ReactNode) => (
    <LegalLink href={LEGAL_PAGES.cookiePolicy.href}>{chunks}</LegalLink>
  ),
};
