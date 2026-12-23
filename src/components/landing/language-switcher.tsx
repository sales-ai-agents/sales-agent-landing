"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  APP_LOCALES,
  LOCALE_LABEL,
  LOCALE_META,
  LOCALE_NATIVE_NAME,
  LOCALES,
  type Locale,
} from "@/lib/i18n/config";
import { persistLocale } from "@/lib/i18n/locale-cookie";
import { localizedPath } from "@/lib/i18n/paths";

const LOCALE_SEGMENT = new RegExp(`^/(?:${LOCALES.join("|")})(?=/|$)`);

const ROOT_PATH = "/";

const stripLocalePrefix = (pathname: string): string =>
  pathname.replace(LOCALE_SEGMENT, "") || ROOT_PATH;

interface LanguageSwitcherProps {
  locale: Locale;
  label: string;
}

export function LanguageSwitcher({ locale, label }: LanguageSwitcherProps) {
  const basePath = stripLocalePrefix(usePathname());

  return (
    <nav className="nav-lang" aria-label={label}>
      {APP_LOCALES.map((target) => (
        <Link
          key={target}
          href={localizedPath(target, basePath)}
          hrefLang={LOCALE_META[target].hreflang}
          lang={target}
          title={LOCALE_NATIVE_NAME[target]}
          aria-current={target === locale ? "true" : undefined}
          prefetch={false}
          onClick={() => persistLocale(target)}
        >
          {LOCALE_LABEL[target]}
        </Link>
      ))}
    </nav>
  );
}
