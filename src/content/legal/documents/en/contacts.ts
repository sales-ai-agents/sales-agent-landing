import { COMPANY_INFO, LEGAL_PAGES } from "@/lib/constants";

import { contacts, paragraph, section, translationIntro } from "../../builders";
import { LEGAL_ENTITY } from "../../entity";
import type { LegalTranslation } from "../../types";

export const contactsEn: LegalTranslation = {
  title: "Contact information",
  metaTitle: "Contacts",
  metaDescription:
    "Contact and registration details of calls4u.ai: name, tax ID (RNOKPP), address, phone, email and support hours.",
  intro: translationIntro("en"),
  sections: [
    section(
      undefined,
      contacts([
        { label: "Store", value: COMPANY_INFO.site },
        { label: "Full name", value: LEGAL_ENTITY.en.legalName },
        { label: "Tax ID (RNOKPP)", value: COMPANY_INFO.taxId },
        { label: "Tax system", value: LEGAL_ENTITY.en.taxSystem },
        { label: "Registered address", value: LEGAL_ENTITY.en.address },
        { label: "Phone", value: COMPANY_INFO.phone },
        { label: "Email", value: COMPANY_INFO.email },
        { label: "Support hours", value: "Mon–Fri, 10:00–19:00 (Kyiv time)" },
      ])
    ),
    section(
      undefined,
      paragraph(
        "Business is conducted remotely at the registered address stated above. For any questions about the Service, payments or the processing of personal data, contact us at ",
        { label: COMPANY_INFO.email, href: `mailto:${COMPANY_INFO.email}` },
        "."
      ),
      paragraph(
        "Legal documents of the Service: ",
        { label: "Public Offer", href: LEGAL_PAGES.offer.href },
        ", ",
        { label: "Terms of Service", href: LEGAL_PAGES.serviceTerms.href },
        ", ",
        { label: "Refund Policy", href: LEGAL_PAGES.refundPolicy.href },
        ", ",
        { label: "Privacy Policy", href: LEGAL_PAGES.privacyPolicy.href },
        "."
      )
    ),
  ],
};
