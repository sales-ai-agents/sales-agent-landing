import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_SECONDS, type AppLocale } from "./config";

const SECURE_PROTOCOL = "https:";

export const persistLocale = (locale: AppLocale): void => {
  const attributes = [
    `${LOCALE_COOKIE}=${locale}`,
    "path=/",
    `max-age=${LOCALE_COOKIE_MAX_AGE_SECONDS}`,
    "samesite=lax",
  ];
  if (window.location.protocol === SECURE_PROTOCOL) attributes.push("secure");
  document.cookie = attributes.join("; ");
};

export const readLocaleCookie = (): string | undefined =>
  document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${LOCALE_COOKIE}=`))
    ?.slice(LOCALE_COOKIE.length + 1);
