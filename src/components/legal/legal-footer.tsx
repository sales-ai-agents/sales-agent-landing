import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { getCookieConsentCopy } from "@/components/cookie-consent/cookie-consent-copy";
import { CookieSettingsButton } from "@/components/cookie-consent/cookie-settings-button";
import { getLegalChromeCopy, LEGAL_PAGE_KEYS } from "@/content/legal/chrome";
import { COMPANY_INFO, LEGAL_PAGES } from "@/lib/constants";
import { LOCALE_META, type Locale } from "@/lib/i18n/config";
import { homePath, legalPath } from "@/lib/i18n/paths";
import { SITE_CONTACT } from "@/lib/site";

const LINK_CLASS_NAME = "text-sm text-white/90 transition-colors hover:text-white";
const BUTTON_CLASS_NAME = `${LINK_CLASS_NAME} cursor-pointer text-left`;

interface LegalFooterProps {
  locale: Locale;
}

export function LegalFooter({ locale }: LegalFooterProps) {
  const copy = getLegalChromeCopy(locale);

  return (
    <footer lang={LOCALE_META[locale].hreflang} className="bg-primary">
      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-10 md:grid-cols-2">
        <nav aria-label={copy.navLabel}>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-white uppercase">
            {copy.documentsHeading}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {LEGAL_PAGE_KEYS.map((pageKey) => (
              <li key={pageKey}>
                <Link
                  href={legalPath(locale, LEGAL_PAGES[pageKey].href)}
                  className={LINK_CLASS_NAME}
                >
                  {copy.pageLabels[pageKey]}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton
                label={getCookieConsentCopy(locale).settingsLink}
                className={BUTTON_CLASS_NAME}
              />
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-white uppercase">
            {copy.contactsHeading}
          </h2>
          <ul className="flex flex-col gap-3">
            <li>
              <a href={`mailto:${SITE_CONTACT.email}`} className={`${LINK_CLASS_NAME} flex gap-2`}>
                <Mail className="size-4 shrink-0" aria-hidden="true" />
                {SITE_CONTACT.email}
              </a>
            </li>
            <li>
              <a href={`tel:${SITE_CONTACT.phone}`} className={`${LINK_CLASS_NAME} flex gap-2`}>
                <Phone className="size-4 shrink-0" aria-hidden="true" />
                {COMPANY_INFO.phone}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="mx-auto max-w-5xl px-6 pb-8 text-sm text-white/90">
        © {new Date().getFullYear()}{" "}
        <Link href={homePath(locale)} className="underline">
          {COMPANY_INFO.site}
        </Link>
        . {copy.rightsReserved}
      </p>
    </footer>
  );
}
