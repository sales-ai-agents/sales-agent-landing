import { LEGAL_PAGES } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";

export type LegalPageKey = keyof typeof LEGAL_PAGES;

export interface LegalChromeCopy {
  readonly navLabel: string;
  readonly documentsHeading: string;
  readonly contactsHeading: string;
  readonly rightsReserved: string;
  readonly backLabel: string;
  readonly pageLabels: Readonly<Record<LegalPageKey, string>>;
}

export const LEGAL_PAGE_KEYS = Object.keys(LEGAL_PAGES) as readonly LegalPageKey[];

const UK: LegalChromeCopy = {
  navLabel: "Правові документи",
  documentsHeading: "Документи",
  contactsHeading: "Контакти",
  rightsReserved: "Всі права захищені.",
  backLabel: "Назад",
  pageLabels: {
    offer: LEGAL_PAGES.offer.label,
    serviceTerms: LEGAL_PAGES.serviceTerms.label,
    refundPolicy: LEGAL_PAGES.refundPolicy.label,
    privacyPolicy: LEGAL_PAGES.privacyPolicy.label,
    cookiePolicy: LEGAL_PAGES.cookiePolicy.label,
    termsOfUse: LEGAL_PAGES.termsOfUse.label,
    contacts: LEGAL_PAGES.contacts.label,
  },
};

const RU: LegalChromeCopy = {
  navLabel: "Правовые документы",
  documentsHeading: "Документы",
  contactsHeading: "Контакты",
  rightsReserved: "Все права защищены.",
  backLabel: "Назад",
  pageLabels: {
    offer: "Публичная оферта",
    serviceTerms: "Условия предоставления услуг",
    refundPolicy: "Условия возврата средств",
    privacyPolicy: "Политика конфиденциальности",
    cookiePolicy: "Политика cookie",
    termsOfUse: "Условия использования сайта",
    contacts: "Контакты",
  },
};

const EN: LegalChromeCopy = {
  navLabel: "Legal documents",
  documentsHeading: "Documents",
  contactsHeading: "Contacts",
  rightsReserved: "All rights reserved.",
  backLabel: "Back",
  pageLabels: {
    offer: "Public Offer",
    serviceTerms: "Terms of Service",
    refundPolicy: "Refund Policy",
    privacyPolicy: "Privacy Policy",
    cookiePolicy: "Cookie Policy",
    termsOfUse: "Website Terms of Use",
    contacts: "Contacts",
  },
};

const COPY: Readonly<Record<Locale, LegalChromeCopy>> = { uk: UK, ru: RU, en: EN };

export const getLegalChromeCopy = (locale: Locale): LegalChromeCopy => COPY[locale];
