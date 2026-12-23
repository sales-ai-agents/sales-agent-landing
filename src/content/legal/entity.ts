import { COMPANY_INFO } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";

export interface LegalEntityDetails {
  readonly legalName: string;
  readonly shortName: string;
  readonly taxSystem: string;
  readonly address: string;
}

export const LEGAL_ENTITY: Readonly<Record<Locale, LegalEntityDetails>> = {
  uk: {
    legalName: COMPANY_INFO.legalName,
    shortName: COMPANY_INFO.shortName,
    taxSystem: COMPANY_INFO.taxSystem,
    address: COMPANY_INFO.address,
  },
  ru: {
    legalName: "Физическое лицо-предприниматель Овсиенко Богдан Владимирович",
    shortName: "ФЛП Овсиенко Богдан Владимирович",
    taxSystem: "Упрощенная система налогообложения, 3 группа, 5% (не плательщик НДС)",
    address: "02000, г. Киев, б-р Ярослава Гашека, 24",
  },
  en: {
    legalName: "Individual entrepreneur (FOP) Bohdan Volodymyrovych Ovsiienko",
    shortName: "FOP Ovsiienko Bohdan Volodymyrovych",
    taxSystem: "Simplified taxation system, Group 3, 5% (not a VAT payer)",
    address: "24 Yaroslava Hasheka Blvd, Kyiv, 02000, Ukraine",
  },
};
