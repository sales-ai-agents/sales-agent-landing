import { COMPANY_INFO, LEGAL_PAGES } from "@/lib/constants";

import { contacts, paragraph, section, translationIntro } from "../../builders";
import { LEGAL_ENTITY } from "../../entity";
import type { LegalTranslation } from "../../types";

export const contactsRu: LegalTranslation = {
  title: "Контактная информация",
  metaTitle: "Контакты",
  metaDescription:
    "Контактные и регистрационные данные calls4u.ai: наименование, РНУКПН, адрес, телефон, электронная почта и режим работы службы поддержки.",
  intro: translationIntro("ru"),
  sections: [
    section(
      undefined,
      contacts([
        { label: "Магазин", value: COMPANY_INFO.site },
        { label: "Полное наименование", value: LEGAL_ENTITY.ru.legalName },
        { label: "РНУКПН (ИНН)", value: COMPANY_INFO.taxId },
        { label: "Система налогообложения", value: LEGAL_ENTITY.ru.taxSystem },
        { label: "Юридический адрес", value: LEGAL_ENTITY.ru.address },
        { label: "Телефон", value: COMPANY_INFO.phone },
        { label: "Электронная почта", value: COMPANY_INFO.email },
        { label: "Режим работы поддержки", value: "Пн–Пт, 10:00–19:00 (по киевскому времени)" },
      ])
    ),
    section(
      undefined,
      paragraph(
        "Деятельность осуществляется дистанционно по адресу регистрации, указанному выше. По всем вопросам относительно работы Сервиса, оплаты и обработки персональных данных обращайтесь на ",
        { label: COMPANY_INFO.email, href: `mailto:${COMPANY_INFO.email}` },
        "."
      ),
      paragraph(
        "Правовые документы Сервиса: ",
        { label: "Публичная оферта", href: LEGAL_PAGES.offer.href },
        ", ",
        { label: "Условия предоставления услуг", href: LEGAL_PAGES.serviceTerms.href },
        ", ",
        { label: "Условия возврата средств", href: LEGAL_PAGES.refundPolicy.href },
        ", ",
        { label: "Политика конфиденциальности", href: LEGAL_PAGES.privacyPolicy.href },
        "."
      )
    ),
  ],
};
