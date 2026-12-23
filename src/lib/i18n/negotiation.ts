import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

const COUNTRY_HEADERS = ["x-vercel-ip-country", "cf-ipcountry"] as const;

const UKRAINE_COUNTRY_CODE = "UA";

const RUSSIAN_SPEAKING_COUNTRIES: ReadonlySet<string> = new Set([
  "BY",
  "KZ",
  "KG",
  "UZ",
  "TJ",
  "AZ",
  "AM",
  "MD",
  "GE",
  "RU",
]);

const UNKNOWN_COUNTRY_CODES: ReadonlySet<string> = new Set(["XX", "T1"]);

const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

const DEFAULT_QUALITY = 1;

interface LanguagePreference {
  readonly language: string;
  readonly quality: number;
}

export interface LocaleSignals {
  readonly cookie?: string | null;
  readonly acceptLanguage?: string | null;
  readonly country?: string | null;
}

const parseQuality = (parameters: readonly string[]): number => {
  const qualityParameter = parameters.find((parameter) => parameter.trim().startsWith("q="));
  if (!qualityParameter) return DEFAULT_QUALITY;

  const quality = Number(qualityParameter.trim().slice(2));
  return Number.isFinite(quality) ? quality : 0;
};

const parseLanguagePreference = (entry: string): LanguagePreference => {
  const [tag, ...parameters] = entry.split(";");
  const language = tag.trim().split("-")[0].toLowerCase();
  return { language, quality: parseQuality(parameters) };
};

export const matchAcceptLanguage = (header: string | null | undefined): Locale | undefined => {
  if (!header) return undefined;

  const [best] = header
    .split(",")
    .map(parseLanguagePreference)
    .filter(({ language, quality }) => quality > 0 && isLocale(language))
    .sort((first, second) => second.quality - first.quality);

  return isLocale(best?.language) ? best.language : undefined;
};

export const matchCountry = (country: string | null | undefined): Locale | undefined => {
  const code = country?.trim().toUpperCase();
  if (!code || !COUNTRY_CODE_PATTERN.test(code) || UNKNOWN_COUNTRY_CODES.has(code)) {
    return undefined;
  }
  if (code === UKRAINE_COUNTRY_CODE) return "uk";
  return RUSSIAN_SPEAKING_COUNTRIES.has(code) ? "ru" : "en";
};

export const readCountry = (headers: Headers): string | null => {
  for (const name of COUNTRY_HEADERS) {
    const value = headers.get(name);
    if (value) return value;
  }
  return null;
};

export const readLocaleSignals = (
  headers: Headers,
  cookie: string | null | undefined
): LocaleSignals => ({
  cookie,
  acceptLanguage: headers.get("accept-language"),
  country: readCountry(headers),
});

export const negotiateLocale = ({ cookie, acceptLanguage, country }: LocaleSignals): Locale => {
  if (isLocale(cookie)) return cookie;
  return matchAcceptLanguage(acceptLanguage) ?? matchCountry(country) ?? DEFAULT_LOCALE;
};
