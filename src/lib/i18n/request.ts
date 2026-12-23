import { cookies, headers } from "next/headers";
import type { Messages } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { DEFAULT_TIME_ZONE, LOCALE_COOKIE, toAppLocale, type AppLocale } from "@/lib/i18n/config";
import { negotiateLocale, readLocaleSignals } from "@/lib/i18n/negotiation";

const MESSAGE_LOADERS: Readonly<Record<AppLocale, () => Promise<Messages>>> = {
  uk: async () => (await import("@/messages/uk")).default,
  en: async () => (await import("@/messages/en")).default,
};

const resolveRequestLocale = async (): Promise<AppLocale> => {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  const signals = readLocaleSignals(headerList, cookieStore.get(LOCALE_COOKIE)?.value);
  return toAppLocale(negotiateLocale(signals));
};

export default getRequestConfig(async () => {
  const locale = await resolveRequestLocale();
  const messages = await MESSAGE_LOADERS[locale]();
  return { locale, messages, timeZone: DEFAULT_TIME_ZONE };
});
