export const LOCALES = ["uk", "ru", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const APP_LOCALES = ["uk", "en"] as const satisfies readonly Locale[];

export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "uk";

export const X_DEFAULT_HREFLANG = "x-default";

export const X_DEFAULT_LOCALE: Locale = "en";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export const DEFAULT_TIME_ZONE = "Europe/Kyiv";

interface LocaleMeta {
  readonly hreflang: string;
  readonly ogLocale: string;
  readonly intl: string;
}

export const LOCALE_META: Readonly<Record<Locale, LocaleMeta>> = {
  uk: { hreflang: "uk", ogLocale: "uk_UA", intl: "uk-UA" },
  ru: { hreflang: "ru", ogLocale: "ru_RU", intl: "ru-RU" },
  en: { hreflang: "en", ogLocale: "en_US", intl: "en-GB" },
};

export const LOCALE_LABEL: Readonly<Record<AppLocale, string>> = {
  uk: "УКР",
  en: "ENG",
};

export const LOCALE_NATIVE_NAME: Readonly<Record<Locale, string>> = {
  uk: "Українська",
  ru: "Русский",
  en: "English",
};

export const isLocale = (value: string | null | undefined): value is Locale =>
  typeof value === "string" && (LOCALES as readonly string[]).includes(value);

export const isAppLocale = (value: string | null | undefined): value is AppLocale =>
  typeof value === "string" && (APP_LOCALES as readonly string[]).includes(value);

export const toAppLocale = (locale: Locale): AppLocale =>
  isAppLocale(locale) ? locale : DEFAULT_LOCALE;

export const NON_DEFAULT_LOCALES: readonly Locale[] = LOCALES.filter(
  (locale) => locale !== DEFAULT_LOCALE
);
