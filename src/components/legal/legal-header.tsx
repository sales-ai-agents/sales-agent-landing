import Image from "next/image";
import Link from "next/link";

import { LegalBackButton } from "@/components/legal/legal-back-button";
import { getLegalChromeCopy } from "@/content/legal/chrome";
import { LOCALE_META, type Locale } from "@/lib/i18n/config";
import { homePath } from "@/lib/i18n/paths";

interface LegalHeaderProps {
  locale: Locale;
}

export function LegalHeader({ locale }: LegalHeaderProps) {
  const { backLabel } = getLegalChromeCopy(locale);
  const homeHref = homePath(locale);

  return (
    <header lang={LOCALE_META[locale].hreflang} className="border-border border-b">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-3">
        <Link href={homeHref} aria-label="Calls4U" className="flex items-center gap-4">
          <Image
            src="/image/Logo.svg"
            alt="Calls4U"
            width={36}
            height={36}
            className="h-auto w-auto"
          />
          <Image
            src="/image/calls4u.svg"
            alt="Calls4U"
            width={90}
            height={24}
            className="hidden h-auto w-auto sm:block"
            aria-hidden="true"
          />
        </Link>
        <LegalBackButton label={backLabel} fallbackHref={homeHref} />
      </div>
    </header>
  );
}
